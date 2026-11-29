import { ApiError } from './errors.js';

export const SUPPORTED_LANGUAGES: Record<string, string> = {
  tr: 'Turkish',
  en: 'English',
  de: 'German',
  ru: 'Russian',
};

const VALID_LEVELS = new Set(['A1', 'A2', 'B1']);

const ALLOWED_STORAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'audio/webm',
  'audio/mpeg',
  'audio/ogg',
  'application/json',
]);

export const MAX_STORAGE_FILE_BYTES = 5 * 1024 * 1024; // 5 MiB

function stripControlChars(value: string): string {
  // Preserve newlines and tabs while stripping unsafe ASCII control characters
  let result = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      result += value[i];
    }
  }
  return result;
}

function asTrimmedString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return stripControlChars(value).trim().slice(0, maxLen);
}

export interface ValidatedTutorReplyInput {
  targetLang: string;
  targetLanguageName: string;
  explanationLang: 'Turkish' | 'English';
  level: 'A1' | 'A2' | 'B1';
  personaName: string;
  personaCity: string;
  unitTitle: string;
  missionPrompt: string;
  targetVocab: string[];
  history: { sender: string; text: string }[];
  userMessage: string;
}

export function validateTutorReplyInput(body: unknown): ValidatedTutorReplyInput {
  if (!body || typeof body !== 'object') {
    throw new ApiError(400, 'INVALID_REQUEST', 'Request body must be a JSON object.');
  }

  const raw = body as Record<string, unknown>;
  const targetLang = asTrimmedString(raw.targetLang, 8);
  const userMessage = asTrimmedString(raw.userMessage, 800);

  if (!targetLang || !SUPPORTED_LANGUAGES[targetLang] || !userMessage) {
    throw new ApiError(400, 'INVALID_REQUEST', 'Valid targetLang and non-empty userMessage are required.');
  }

  const levelRaw = asTrimmedString(raw.level, 4);
  const level = (VALID_LEVELS.has(levelRaw) ? levelRaw : 'A1') as 'A1' | 'A2' | 'B1';
  const explanationLang = raw.uiLang === 'en' ? 'English' : 'Turkish';

  const targetVocab = Array.isArray(raw.targetVocab)
    ? raw.targetVocab
        .slice(0, 12)
        .map((item) => asTrimmedString(item, 120))
        .filter(Boolean)
    : [];

  const history = Array.isArray(raw.history)
    ? raw.history
        .slice(-8)
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => ({
          sender: asTrimmedString(item.sender, 60) || 'Learner',
          text: asTrimmedString(item.text, 300),
        }))
        .filter((item) => Boolean(item.text))
    : [];

  return {
    targetLang,
    targetLanguageName: SUPPORTED_LANGUAGES[targetLang],
    explanationLang,
    level,
    personaName: asTrimmedString(raw.personaName, 80) || 'a native speaking partner',
    personaCity: asTrimmedString(raw.personaCity, 80) || 'your home city',
    unitTitle: asTrimmedString(raw.unitTitle, 140) || 'Everyday conversation',
    missionPrompt: asTrimmedString(raw.missionPrompt, 300) || 'Practice natural everyday expressions',
    targetVocab,
    history,
    userMessage,
  };
}

export interface ValidatedWritingFeedbackInput {
  targetLang: string;
  targetLanguageName: string;
  explanationLang: 'Turkish' | 'English';
  level: 'A1' | 'A2' | 'B1';
  promptText: string;
  submission: string;
}

export function validateWritingFeedbackInput(body: unknown): ValidatedWritingFeedbackInput {
  if (!body || typeof body !== 'object') {
    throw new ApiError(400, 'INVALID_REQUEST', 'Request body must be a JSON object.');
  }

  const raw = body as Record<string, unknown>;
  const targetLang = asTrimmedString(raw.targetLang, 8);
  const submission = asTrimmedString(raw.submission, 1200);

  if (!targetLang || !SUPPORTED_LANGUAGES[targetLang] || !submission) {
    throw new ApiError(400, 'INVALID_REQUEST', 'Valid targetLang and non-empty submission are required.');
  }

  const levelRaw = asTrimmedString(raw.level, 4);
  const level = (VALID_LEVELS.has(levelRaw) ? levelRaw : 'A1') as 'A1' | 'A2' | 'B1';

  return {
    targetLang,
    targetLanguageName: SUPPORTED_LANGUAGES[targetLang],
    explanationLang: raw.uiLang === 'en' ? 'English' : 'Turkish',
    level,
    promptText: asTrimmedString(raw.promptText, 400) || 'Short unit exercise',
    submission,
  };
}

export interface ValidatedSignedUrlInput {
  action: 'upload' | 'download';
  objectPath: string;
  contentType?: string;
  contentLength?: number;
}

/**
 * Sanitizes and validates a private Firebase Storage object path to block path traversal
 * and unauthorized MIME types or oversized payloads.
 */
export function validateSignedUrlInput(body: unknown): ValidatedSignedUrlInput {
  if (!body || typeof body !== 'object') {
    throw new ApiError(400, 'INVALID_REQUEST', 'Request body must be a JSON object.');
  }

  const raw = body as Record<string, unknown>;
  const action = raw.action;
  if (action !== 'upload' && action !== 'download') {
    throw new ApiError(400, 'INVALID_ACTION', 'Action must be either "upload" or "download".');
  }

  const objectPath = asTrimmedString(raw.objectPath, 240);
  if (
    !objectPath ||
    objectPath.startsWith('/') ||
    objectPath.includes('\\') ||
    objectPath.includes('..') ||
    objectPath.includes('//') ||
    !/^[a-zA-Z0-9/_.-]+$/.test(objectPath)
  ) {
    throw new ApiError(400, 'INVALID_OBJECT_PATH', 'Invalid or unsafe storage object path.');
  }

  let contentType: string | undefined;
  let contentLength: number | undefined;

  if (action === 'upload') {
    const rawType = asTrimmedString(raw.contentType, 100).toLowerCase();
    if (!ALLOWED_STORAGE_MIME_TYPES.has(rawType)) {
      throw new ApiError(400, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported file content type.');
    }
    contentType = rawType;

    if (raw.contentLength !== undefined) {
      const lengthNum = Number(raw.contentLength);
      if (!Number.isFinite(lengthNum) || lengthNum <= 0 || lengthNum > MAX_STORAGE_FILE_BYTES) {
        throw new ApiError(
          413,
          'PAYLOAD_TOO_LARGE',
          `File size must be between 1 byte and ${MAX_STORAGE_FILE_BYTES} bytes.`
        );
      }
      contentLength = Math.floor(lengthNum);
    }
  }

  return { action, objectPath, contentType, contentLength };
}
