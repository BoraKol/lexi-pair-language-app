import type { AuthGateway } from '../../domain/ports/AuthGateway';
import type { KeyValueStorage } from '../../domain/ports/KeyValueStorage';
import type { LearningRepository } from '../../domain/ports/LearningRepository';
import type { StorageGateway } from '../../domain/ports/StorageGateway';
import type { TutorGateway } from '../../domain/ports/TutorGateway';
import { HttpTutorAdapter } from '../../infrastructure/ai/httpTutorAdapter';
import { FirebaseAuthAdapter } from '../../infrastructure/firebase/firebaseAuthAdapter';
import { FirestoreLearningRepository } from '../../infrastructure/firebase/firestoreRepository';
import { BrowserStorageAdapter } from '../../infrastructure/storage/browserStorage';
import { PrivateStorageAdapter } from '../../infrastructure/storage/privateStorageAdapter';

export interface AppServices {
  readonly auth: AuthGateway;
  readonly repository: LearningRepository;
  readonly tutor: TutorGateway;
  readonly storage: StorageGateway;
  readonly kv: KeyValueStorage;
}

const authAdapter = new FirebaseAuthAdapter();

/**
 * Composition root wiring domain ports to concrete infrastructure adapters.
 */
export const appServices: AppServices = {
  auth: authAdapter,
  repository: new FirestoreLearningRepository(),
  tutor: new HttpTutorAdapter(),
  storage: new PrivateStorageAdapter(authAdapter),
  kv: new BrowserStorageAdapter(),
};
