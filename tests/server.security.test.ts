import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { getServerEnv } from '../server/config/env';
import { ApiError } from '../server/domain/errors';
import {
  MAX_STORAGE_FILE_BYTES,
  validateSignedUrlInput,
  validateTutorReplyInput,
  validateWritingFeedbackInput,
} from '../server/domain/validation';
import { SlidingWindowRateLimiter } from '../server/http/rateLimiter';
import { signGcsV4Url } from '../server/infrastructure/gcsSigner';

test('getServerEnv loads server-only secrets safely and rejects placeholder API keys', () => {
  const placeholderEnv = getServerEnv({
    GEMINI_API_KEY: 'MY_GEMINI_API_KEY',
  });
  assert.equal(placeholderEnv.geminiApiKey, null);
  assert.equal(placeholderEnv.geminiModel, 'gemini-3-flash-preview');
  assert.equal(placeholderEnv.firebaseStorage, null);

  const validEnv = getServerEnv({
    GEMINI_API_KEY: 'real-server-key',
    GEMINI_MODEL: 'gemini-3-flash-preview',
    FIREBASE_PROJECT_ID: 'demo-proj',
    FIREBASE_STORAGE_BUCKET: 'demo-proj.firebasestorage.app',
    FIREBASE_CLIENT_EMAIL: 'svc@demo-proj.iam.gserviceaccount.com',
    FIREBASE_PRIVATE_KEY: 'line1\\nline2',
  });
  assert.equal(validEnv.geminiApiKey, 'real-server-key');
  assert.ok(validEnv.firebaseStorage);
  assert.equal(validEnv.firebaseStorage.privateKey, 'line1\nline2');
});

test('validateTutorReplyInput and validateWritingFeedbackInput sanitize and enforce bounds', () => {
  const reply = validateTutorReplyInput({
    targetLang: 'de',
    uiLang: 'tr',
    level: 'A2',
    userMessage: '  Hallo\x00 Welt!  ',
    history: [{ sender: 'Learner', text: 'Hi' }],
  });
  assert.equal(reply.targetLanguageName, 'German');
  assert.equal(reply.userMessage, 'Hallo Welt!');

  assert.throws(
    () => validateTutorReplyInput({ targetLang: 'xx', userMessage: 'Hi' }),
    (err: unknown) => err instanceof ApiError && err.statusCode === 400
  );

  const fb = validateWritingFeedbackInput({
    targetLang: 'ru',
    uiLang: 'en',
    submission: 'Привет!',
  });
  assert.equal(fb.explanationLang, 'English');
  assert.equal(fb.targetLanguageName, 'Russian');
});

test('validateSignedUrlInput blocks path traversal, disallowed MIME types, and oversized uploads', () => {
  const valid = validateSignedUrlInput({
    action: 'upload',
    objectPath: 'avatars/profile.webp',
    contentType: 'image/webp',
    contentLength: 1024,
  });
  assert.equal(valid.objectPath, 'avatars/profile.webp');

  for (const badPath of ['../secret.txt', '/etc/passwd', 'a//b.png', 'a\\b.png', 'file name.png']) {
    assert.throws(
      () =>
        validateSignedUrlInput({
          action: 'download',
          objectPath: badPath,
        }),
      (err: unknown) => err instanceof ApiError && err.code === 'INVALID_OBJECT_PATH'
    );
  }

  assert.throws(
    () =>
      validateSignedUrlInput({
        action: 'upload',
        objectPath: 'script.js',
        contentType: 'application/javascript',
        contentLength: 200,
      }),
    (err: unknown) => err instanceof ApiError && err.code === 'UNSUPPORTED_MEDIA_TYPE'
  );

  assert.throws(
    () =>
      validateSignedUrlInput({
        action: 'upload',
        objectPath: 'big.jpg',
        contentType: 'image/jpeg',
        contentLength: MAX_STORAGE_FILE_BYTES + 1,
      }),
    (err: unknown) => err instanceof ApiError && err.statusCode === 413
  );
});

test('signGcsV4Url signs valid Google Cloud Storage V4 upload and download URLs', () => {
  const { privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  });

  const signed = signGcsV4Url({
    config: {
      projectId: 'lexipair-test',
      bucket: 'lexipair-private.firebasestorage.app',
      clientEmail: 'storage-signer@lexipair-test.iam.gserviceaccount.com',
      privateKey,
    },
    objectPath: 'users/uid123/notes/backup.json',
    method: 'PUT',
    contentType: 'application/json',
    expiresInSeconds: 300,
    now: new Date('2026-11-28T12:00:00.000Z'),
  });

  const parsed = new URL(signed.url);
  assert.equal(parsed.hostname, 'storage.googleapis.com');
  assert.equal(
    parsed.pathname,
    '/lexipair-private.firebasestorage.app/users/uid123/notes/backup.json'
  );
  assert.equal(parsed.searchParams.get('X-Goog-Algorithm'), 'GOOG4-RSA-SHA256');
  assert.equal(parsed.searchParams.get('X-Goog-SignedHeaders'), 'content-type;host');
  assert.match(parsed.searchParams.get('X-Goog-Signature') ?? '', /^[a-f0-9]{512}$/);
  assert.equal(signed.expiresAt, '2026-11-28T12:05:00.000Z');
});

test('SlidingWindowRateLimiter enforces per-window request cap and resets after window', () => {
  const limiter = new SlidingWindowRateLimiter(2, 10_000);
  const t0 = 1_000_000;

  assert.equal(limiter.consume('1.2.3.4', t0).allowed, true);
  assert.equal(limiter.consume('1.2.3.4', t0 + 1000).allowed, true);

  const blocked = limiter.consume('1.2.3.4', t0 + 2000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);

  assert.equal(limiter.consume('1.2.3.4', t0 + 11_000).allowed, true);
});
