import crypto from 'node:crypto';
import { ApiError } from '../domain/errors.js';

const GOOGLE_CERT_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CachedCerts {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let certCache: CachedCerts | null = null;

function decodeBase64UrlJson<T>(segment: string): T {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const raw = Buffer.from(padded, 'base64').toString('utf8');
  return JSON.parse(raw) as T;
}

async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && certCache.expiresAtMs > now) {
    return certCache.certs;
  }

  const response = await fetch(GOOGLE_CERT_URL);
  if (!response.ok) {
    throw new ApiError(502, 'AUTH_CERT_FETCH_FAILED', 'Unable to verify authentication token.');
  }

  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlSeconds = maxAgeMatch ? Math.min(86_400, Number(maxAgeMatch[1])) : 3600;
  const certs = (await response.json()) as Record<string, string>;

  certCache = {
    certs,
    expiresAtMs: now + ttlSeconds * 1000,
  };
  return certs;
}

/**
 * Cryptographically verifies a Firebase Auth ID token (RS256) against Google's public X.509 certs
 * and returns the authenticated user's UID.
 */
export async function verifyFirebaseIdToken(token: string, projectId: string): Promise<string> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new ApiError(401, 'INVALID_TOKEN', 'Malformed authentication token.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  let header: { alg?: string; kid?: string };
  let payload: {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
  };

  try {
    header = decodeBase64UrlJson(headerB64);
    payload = decodeBase64UrlJson(payloadB64);
  } catch {
    throw new ApiError(401, 'INVALID_TOKEN', 'Unable to decode authentication token.');
  }

  if (header.alg !== 'RS256' || !header.kid) {
    throw new ApiError(401, 'INVALID_TOKEN', 'Unsupported token signing algorithm.');
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;

  if (
    payload.aud !== projectId ||
    payload.iss !== expectedIssuer ||
    typeof payload.sub !== 'string' ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(payload.sub) ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSeconds
  ) {
    throw new ApiError(401, 'TOKEN_CLAIMS_INVALID', 'Authentication token claims are invalid or expired.');
  }

  const certs = await fetchGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new ApiError(401, 'UNKNOWN_KEY_ID', 'Authentication token key ID was not recognized.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  const signature = Buffer.from(
    signatureB64.replace(/-/g, '+').replace(/_/g, '/'),
    'base64'
  );

  if (!verifier.verify(certPem, signature)) {
    throw new ApiError(401, 'INVALID_SIGNATURE', 'Authentication token signature verification failed.');
  }

  return payload.sub;
}
