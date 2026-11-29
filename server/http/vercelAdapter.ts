import type { IncomingMessage, ServerResponse } from 'node:http';
import { getServerEnv } from '../config/env.js';
import { ApiError } from '../domain/errors.js';
import { SlidingWindowRateLimiter } from './rateLimiter.js';

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
}

export type ApiResponse = ServerResponse & {
  status?: (code: number) => ApiResponse;
  json?: (payload: unknown) => void;
};

export interface RouteOptions {
  method: 'GET' | 'POST';
  rateLimitPerMinute?: number;
}

const DEFAULT_MAX_BODY_BYTES = 128 * 1024; // 128 KiB JSON body cap

function sendJson(res: ApiResponse, statusCode: number, payload: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const next = res.status(statusCode);
    if (typeof next.json === 'function') {
      next.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function applyApiHeaders(req: ApiRequest, res: ApiResponse): void {
  const { allowedOrigin } = getServerEnv();
  const origin = req.headers.origin;

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (allowedOrigin && origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
}

async function readJsonBody(req: ApiRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        throw new ApiError(400, 'INVALID_JSON', 'Request body contains malformed JSON.');
      }
    }
    return req.body;
  }

  return new Promise<unknown>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > DEFAULT_MAX_BODY_BYTES) {
        reject(new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Request payload exceeds maximum limit.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new ApiError(400, 'INVALID_JSON', 'Request body contains malformed JSON.'));
      }
    });

    req.on('error', () => {
      reject(new ApiError(400, 'STREAM_ERROR', 'Failed to read request body.'));
    });
  });
}

function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function createApiHandler(
  options: RouteOptions,
  handler: (context: { req: ApiRequest; body: unknown }) => Promise<unknown>
): (req: ApiRequest, res: ApiResponse) => Promise<void> {
  const limiter = new SlidingWindowRateLimiter(options.rateLimitPerMinute ?? 30, 60_000);

  return async (req: ApiRequest, res: ApiResponse): Promise<void> => {
    applyApiHeaders(req, res);

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (req.method !== options.method) {
      res.setHeader('Allow', `${options.method}, OPTIONS`);
      sendJson(res, 405, {
        error: 'METHOD_NOT_ALLOWED',
        message: `Expected ${options.method} request.`,
      });
      return;
    }

    const rate = limiter.consume(getClientIp(req));
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      sendJson(res, 429, {
        error: 'RATE_LIMITED',
        message: 'Too many requests. Please retry shortly.',
      });
      return;
    }

    try {
      const body = options.method === 'POST' ? await readJsonBody(req) : undefined;
      const result = await handler({ req, body });
      sendJson(res, 200, result);
    } catch (error) {
      if (error instanceof ApiError) {
        sendJson(res, error.statusCode, {
          error: error.code,
          message: error.message,
        });
        return;
      }

      console.error('[API] Unhandled error:', error);
      sendJson(res, 500, {
        error: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected server error occurred.',
      });
    }
  };
}
