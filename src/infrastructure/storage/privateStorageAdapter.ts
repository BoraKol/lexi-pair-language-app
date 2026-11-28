import type { AuthGateway } from '../../domain/ports/AuthGateway';
import type {
  SignedUrlRequest,
  SignedUrlResponse,
  StorageGateway,
} from '../../domain/ports/StorageGateway';
import { isPrivateStorageEnabled } from '../config/env';

/**
 * Private Storage Adapter communicating exclusively with the server-side
 * `/api/storage/signed-url` endpoint. Keeps Firebase Storage bucket names,
 * service account credentials, and signing logic strictly inside server `.env`.
 */
export class PrivateStorageAdapter implements StorageGateway {
  constructor(private readonly authGateway: AuthGateway) {}

  get isEnabled(): boolean {
    return isPrivateStorageEnabled();
  }

  async requestSignedUrl(
    request: SignedUrlRequest,
    signal?: AbortSignal
  ): Promise<SignedUrlResponse> {
    if (!this.isEnabled) {
      throw new Error('PRIVATE_STORAGE_DISABLED');
    }

    const user = this.authGateway.getCurrentUser();
    if (!user?.getIdToken) {
      throw new Error('AUTH_REQUIRED_FOR_STORAGE');
    }

    const idToken = await user.getIdToken();
    const response = await fetch('/api/storage/signed-url', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(request),
      signal,
    });

    if (!response.ok) {
      const errBody = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      throw new Error(
        errBody.message || errBody.error || `Signed URL request failed (${response.status})`
      );
    }

    return (await response.json()) as SignedUrlResponse;
  }

  async uploadPrivateFile(file: Blob, objectPath: string, signal?: AbortSignal): Promise<string> {
    const contentType = file.type || 'application/octet-stream';
    const signed = await this.requestSignedUrl(
      {
        objectPath,
        action: 'upload',
        contentType,
        contentLength: file.size,
      },
      signal
    );

    const uploadRes = await fetch(signed.url, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
      },
      body: file,
      signal,
    });

    if (!uploadRes.ok) {
      throw new Error(`Private storage upload failed (${uploadRes.status})`);
    }

    return signed.objectPath;
  }
}
