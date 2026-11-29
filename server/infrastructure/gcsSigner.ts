import crypto from 'node:crypto';
import type { PrivateFirebaseStorageConfig } from '../config/env.js';

export interface GcsV4SignedUrlParams {
  config: PrivateFirebaseStorageConfig;
  objectPath: string;
  method: 'GET' | 'PUT';
  expiresInSeconds?: number;
  contentType?: string;
  now?: Date;
}

export interface GcsV4SignedUrlResult {
  url: string;
  expiresAt: string;
}

function formatIsoDateBasic(date: Date): { dateStamp: string; amzDate: string } {
  const iso = date.toISOString().replace(/[-:]/g, '');
  const dateStamp = iso.slice(0, 8);
  const amzDate = `${iso.slice(0, 15)}Z`;
  return { dateStamp, amzDate };
}

function encodeObjectPath(objectPath: string): string {
  return objectPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

/**
 * Mints a short-lived Google Cloud Storage / Firebase Storage V4 Signed URL
 * using Node's native `node:crypto` (RSA-SHA256) with zero external SDK overhead.
 */
export function signGcsV4Url(params: GcsV4SignedUrlParams): GcsV4SignedUrlResult {
  const {
    config,
    objectPath,
    method,
    expiresInSeconds = 300,
    contentType,
    now = new Date(),
  } = params;

  const clampedTtl = Math.max(60, Math.min(900, Math.floor(expiresInSeconds)));
  const { dateStamp, amzDate } = formatIsoDateBasic(now);
  const credentialScope = `${dateStamp}/auto/storage/goog4_request`;
  const credential = `${config.clientEmail}/${credentialScope}`;

  const host = 'storage.googleapis.com';
  const canonicalUri = `/${encodeURIComponent(config.bucket)}/${encodeObjectPath(objectPath)}`;

  const headersToSign: Record<string, string> = { host };
  if (method === 'PUT' && contentType) {
    headersToSign['content-type'] = contentType;
  }

  const sortedHeaderKeys = Object.keys(headersToSign).sort();
  const signedHeaders = sortedHeaderKeys.join(';');
  const canonicalHeaders = sortedHeaderKeys
    .map((key) => `${key}:${headersToSign[key]}\n`)
    .join('');

  const queryEntries: Array<[string, string]> = [
    ['X-Goog-Algorithm', 'GOOG4-RSA-SHA256'],
    ['X-Goog-Credential', credential],
    ['X-Goog-Date', amzDate],
    ['X-Goog-Expires', String(clampedTtl)],
    ['X-Goog-SignedHeaders', signedHeaders],
  ];
  queryEntries.sort(([a], [b]) => a.localeCompare(b));

  const canonicalQueryString = queryEntries
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');

  const canonicalRequest = [
    method,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const hashedCanonicalRequest = crypto
    .createHash('sha256')
    .update(canonicalRequest, 'utf8')
    .digest('hex');

  const stringToSign = [
    'GOOG4-RSA-SHA256',
    amzDate,
    credentialScope,
    hashedCanonicalRequest,
  ].join('\n');

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(stringToSign, 'utf8');
  const signature = signer.sign(config.privateKey, 'hex');

  const url = `https://${host}${canonicalUri}?${canonicalQueryString}&X-Goog-Signature=${signature}`;
  const expiresAt = new Date(now.getTime() + clampedTtl * 1000).toISOString();

  return { url, expiresAt };
}
