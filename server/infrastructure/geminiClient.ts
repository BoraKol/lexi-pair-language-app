import { GoogleGenAI } from '@google/genai';
import { getServerEnv } from '../config/env.js';

let cachedKey: string | null = null;
let cachedClient: GoogleGenAI | null = null;

/**
 * Returns a cached GoogleGenAI client initialized strictly from server `.env`.
 */
export function getGeminiClient(): GoogleGenAI | null {
  const { geminiApiKey } = getServerEnv();
  if (!geminiApiKey) {
    return null;
  }

  if (cachedClient && cachedKey === geminiApiKey) {
    return cachedClient;
  }

  cachedKey = geminiApiKey;
  cachedClient = new GoogleGenAI({ apiKey: geminiApiKey });
  return cachedClient;
}
