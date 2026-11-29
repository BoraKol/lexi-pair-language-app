export interface PrivateFirebaseStorageConfig {
  readonly projectId: string;
  readonly bucket: string;
  readonly clientEmail: string;
  readonly privateKey: string;
}

export interface ServerEnv {
  readonly geminiApiKey: string | null;
  readonly geminiModel: string;
  readonly allowedOrigin: string;
  readonly port: number;
  readonly isProduction: boolean;
  readonly firebaseStorage: PrivateFirebaseStorageConfig | null;
}

const DEFAULT_GEMINI_MODEL = 'gemini-3-flash-preview';
const PLACEHOLDER_KEYS = new Set(['', 'MY_GEMINI_API_KEY', 'YOUR_GEMINI_API_KEY']);

function stripWrappingQuotes(raw: string | undefined): string {
  if (!raw) return '';
  return raw.trim().replace(/^["']|["']$/g, '').trim();
}

function normalizePrivateKey(raw: string | undefined): string {
  if (!raw) return '';
  return stripWrappingQuotes(raw).replace(/\\n/g, '\n');
}

export function getServerEnv(env: NodeJS.ProcessEnv = process.env): ServerEnv {
  const rawApiKey = stripWrappingQuotes(env.GEMINI_API_KEY);
  const geminiApiKey = PLACEHOLDER_KEYS.has(rawApiKey) ? null : rawApiKey;
  const geminiModel = stripWrappingQuotes(env.GEMINI_MODEL) || DEFAULT_GEMINI_MODEL;

  const projectId = stripWrappingQuotes(env.FIREBASE_PROJECT_ID);
  const bucket = stripWrappingQuotes(env.FIREBASE_STORAGE_BUCKET);
  const clientEmail = stripWrappingQuotes(env.FIREBASE_CLIENT_EMAIL);
  const privateKey = normalizePrivateKey(env.FIREBASE_PRIVATE_KEY);

  const firebaseStorage: PrivateFirebaseStorageConfig | null =
    projectId && bucket && clientEmail && privateKey
      ? { projectId, bucket, clientEmail, privateKey }
      : null;

  return {
    geminiApiKey,
    geminiModel,
    allowedOrigin: stripWrappingQuotes(env.ALLOWED_ORIGIN),
    port: Number(env.PORT) || 3000,
    isProduction: env.NODE_ENV === 'production',
    firebaseStorage,
  };
}
