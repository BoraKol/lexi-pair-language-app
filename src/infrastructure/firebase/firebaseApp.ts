import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getClientFirebaseConfig } from '../config/env';

export interface FirebaseRuntime {
  readonly app: FirebaseApp;
  readonly auth: Auth;
  readonly db: Firestore;
}

let cachedRuntime: FirebaseRuntime | null | undefined;

/**
 * Lazily initializes Firebase Auth and Firestore strictly from `.env` variables.
 * Returns null in Guest / Local Workspace mode when env config is absent.
 */
export function getFirebaseRuntime(): FirebaseRuntime | null {
  if (cachedRuntime !== undefined) {
    return cachedRuntime;
  }

  const config = getClientFirebaseConfig();
  if (!config) {
    cachedRuntime = null;
    return null;
  }

  try {
    const existing = getApps()[0];
    const app =
      existing ??
      initializeApp({
        apiKey: config.apiKey,
        authDomain: config.authDomain,
        projectId: config.projectId,
        messagingSenderId: config.messagingSenderId,
        appId: config.appId,
      });

    const auth = getAuth(app);
    const db = config.firestoreDatabaseId
      ? getFirestore(app, config.firestoreDatabaseId)
      : getFirestore(app);

    cachedRuntime = { app, auth, db };
    return cachedRuntime;
  } catch (error) {
    console.error('[Firebase] Initialization failed; running in Guest Workspace mode.', error);
    cachedRuntime = null;
    return null;
  }
}
