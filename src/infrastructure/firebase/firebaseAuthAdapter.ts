import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import type {
  AuthGateway,
  AuthenticatedUser,
  UnsubscribeFn,
} from '../../domain/ports/AuthGateway';
import { getFirebaseRuntime } from './firebaseApp';

function mapFirebaseUser(user: User): AuthenticatedUser {
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    getIdToken: () => user.getIdToken(),
  };
}

export class FirebaseAuthAdapter implements AuthGateway {
  get isConfigured(): boolean {
    return Boolean(getFirebaseRuntime()?.auth);
  }

  subscribeAuthState(callback: (user: AuthenticatedUser | null) => void): UnsubscribeFn {
    const auth = getFirebaseRuntime()?.auth;
    if (!auth) {
      callback(null);
      return () => {};
    }
    return onAuthStateChanged(auth, (fbUser) => {
      callback(fbUser ? mapFirebaseUser(fbUser) : null);
    });
  }

  getCurrentUser(): AuthenticatedUser | null {
    const current = getFirebaseRuntime()?.auth.currentUser;
    return current ? mapFirebaseUser(current) : null;
  }

  async signInWithGoogle(): Promise<AuthenticatedUser> {
    const auth = getFirebaseRuntime()?.auth;
    if (!auth) throw new Error('FIREBASE_NOT_CONFIGURED');

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    return mapFirebaseUser(cred.user);
  }

  async signInWithEmail(email: string, password: string): Promise<AuthenticatedUser> {
    const auth = getFirebaseRuntime()?.auth;
    if (!auth) throw new Error('FIREBASE_NOT_CONFIGURED');

    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return mapFirebaseUser(cred.user);
  }

  async registerWithEmail(
    name: string,
    email: string,
    password: string
  ): Promise<AuthenticatedUser> {
    const auth = getFirebaseRuntime()?.auth;
    if (!auth) throw new Error('FIREBASE_NOT_CONFIGURED');

    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const trimmedName = name.trim().slice(0, 80);
    if (trimmedName) {
      await updateProfile(cred.user, { displayName: trimmedName });
    }
    return mapFirebaseUser(cred.user);
  }

  async signOut(): Promise<void> {
    const auth = getFirebaseRuntime()?.auth;
    if (!auth) return;
    await signOut(auth);
  }
}
