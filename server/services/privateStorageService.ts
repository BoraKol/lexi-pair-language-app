import { getServerEnv } from '../config/env.js';
import { ApiError } from '../domain/errors.js';
import { validateSignedUrlInput } from '../domain/validation.js';
import { verifyFirebaseIdToken } from '../infrastructure/firebaseTokenVerifier.js';
import { signGcsV4Url } from '../infrastructure/gcsSigner.js';

export interface PrivateSignedUrlResult {
  url: string;
  expiresAt: string;
  objectPath: string;
}

/**
 * Generates a short-lived signed URL for private Firebase Storage objects.
 * Bucket name, service account email, and private key exist strictly in server `.env`.
 * Enforces per-user path isolation (`users/<uid>/...`) using verified Firebase ID tokens.
 */
export async function createPrivateStorageSignedUrl(params: {
  authorizationHeader: string | undefined;
  body: unknown;
}): Promise<PrivateSignedUrlResult> {
  const { firebaseStorage } = getServerEnv();
  if (!firebaseStorage) {
    throw new ApiError(
      503,
      'PRIVATE_STORAGE_NOT_CONFIGURED',
      'Private Firebase Storage environment variables are not configured on the server.'
    );
  }

  const authHeader = (params.authorizationHeader || '').trim();
  if (!authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'AUTH_REQUIRED', 'Bearer authentication token is required.');
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  const uid = await verifyFirebaseIdToken(idToken, firebaseStorage.projectId);
  const input = validateSignedUrlInput(params.body);

  // Strictly namespace every object under the verified user's private directory
  const scopedPrefix = `users/${uid}/`;
  const normalizedPath = input.objectPath.startsWith(scopedPrefix)
    ? input.objectPath
    : `${scopedPrefix}${input.objectPath}`;

  const signed = signGcsV4Url({
    config: firebaseStorage,
    objectPath: normalizedPath,
    method: input.action === 'upload' ? 'PUT' : 'GET',
    contentType: input.contentType,
    expiresInSeconds: 300,
  });

  return {
    url: signed.url,
    expiresAt: signed.expiresAt,
    objectPath: normalizedPath,
  };
}
