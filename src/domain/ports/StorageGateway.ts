export type PrivateStorageAction = 'upload' | 'download';

export interface SignedUrlRequest {
  objectPath: string;
  action: PrivateStorageAction;
  contentType?: string;
  contentLength?: number;
}

export interface SignedUrlResponse {
  url: string;
  expiresAt: string;
  objectPath: string;
}

/**
 * Port for private media / backup storage.
 * All Firebase Storage bucket identifiers and signing keys stay strictly in server `.env`.
 */
export interface StorageGateway {
  readonly isEnabled: boolean;
  requestSignedUrl(request: SignedUrlRequest, signal?: AbortSignal): Promise<SignedUrlResponse>;
  uploadPrivateFile(file: Blob, objectPath: string, signal?: AbortSignal): Promise<string>;
}
