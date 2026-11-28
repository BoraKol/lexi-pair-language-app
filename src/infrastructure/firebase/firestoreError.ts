export type RepositoryOperation = 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';

export class RepositoryError extends Error {
  readonly operation: RepositoryOperation;
  readonly path: string | null;
  readonly code: string;

  constructor(operation: RepositoryOperation, path: string | null, cause: unknown) {
    const code =
      typeof cause === 'object' && cause !== null && 'code' in cause
        ? String((cause as { code?: unknown }).code ?? 'unknown')
        : 'unknown';
    const message = cause instanceof Error ? cause.message : String(cause);
    super(`Repository ${operation} failed (${code}): ${message}`);
    this.name = 'RepositoryError';
    this.operation = operation;
    this.path = path;
    this.code = code;
  }
}

/**
 * Throws a structured RepositoryError without leaking user PII (email, tokens, providerData).
 */
export function throwSanitizedFirestoreError(
  error: unknown,
  operation: RepositoryOperation,
  path: string | null
): never {
  const repoError = new RepositoryError(operation, path, error);
  console.error('[Firestore]', {
    operation: repoError.operation,
    path: repoError.path,
    code: repoError.code,
  });
  throw repoError;
}
