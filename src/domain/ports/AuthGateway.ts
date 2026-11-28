export interface AuthenticatedUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  getIdToken?: () => Promise<string>;
}

export type UnsubscribeFn = () => void;

export interface AuthGateway {
  readonly isConfigured: boolean;
  subscribeAuthState(callback: (user: AuthenticatedUser | null) => void): UnsubscribeFn;
  getCurrentUser(): AuthenticatedUser | null;
  signInWithGoogle(): Promise<AuthenticatedUser>;
  signInWithEmail(email: string, password: string): Promise<AuthenticatedUser>;
  registerWithEmail(name: string, email: string, password: string): Promise<AuthenticatedUser>;
  signOut(): Promise<void>;
}
