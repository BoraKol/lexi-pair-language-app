export interface ClientFirebaseConfig {
  readonly apiKey: string;
  readonly authDomain: string;
  readonly projectId: string;
  readonly messagingSenderId?: string;
  readonly appId: string;
  readonly firestoreDatabaseId?: string;
}

function readEnv(key: keyof ImportMetaEnv): string {
  const raw = import.meta.env[key];
  return typeof raw === 'string' ? raw.trim() : '';
}

/**
 * Resolves client Firebase Web SDK configuration strictly from `.env` (`VITE_FIREBASE_*`).
 * Never falls back to committed JSON files or hardcoded credentials.
 * Firebase Storage bucket & signing keys are intentionally excluded from client env
 * and handled exclusively on the server via `/api/storage/*`.
 */
export function getClientFirebaseConfig(): ClientFirebaseConfig | null {
  const apiKey = readEnv('VITE_FIREBASE_API_KEY');
  const authDomain = readEnv('VITE_FIREBASE_AUTH_DOMAIN');
  const projectId = readEnv('VITE_FIREBASE_PROJECT_ID');
  const appId = readEnv('VITE_FIREBASE_APP_ID');

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID') || undefined,
    appId,
    firestoreDatabaseId: readEnv('VITE_FIREBASE_DATABASE_ID') || undefined,
  };
}

export function isPrivateStorageEnabled(): boolean {
  return readEnv('VITE_PRIVATE_STORAGE_ENABLED').toLowerCase() === 'true';
}
