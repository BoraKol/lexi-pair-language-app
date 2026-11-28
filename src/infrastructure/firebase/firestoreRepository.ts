import {
  Timestamp,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type {
  CefrLevel,
  ChatMessage,
  CommunityCorrection,
  CommunityPost,
  InlineCorrection,
  LangCode,
  LearningGoal,
  PeerProfile,
  UserState,
} from '../../domain/types/language';
import type { UnsubscribeFn } from '../../domain/ports/AuthGateway';
import type {
  LearningRepository,
  PublishCommunityPostInput,
} from '../../domain/ports/LearningRepository';
import { getFirebaseRuntime } from './firebaseApp';
import { throwSanitizedFirestoreError } from './firestoreError';

function isoFromTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function sanitizeId(raw: string, maxLength = 128): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, maxLength);
}

function createDocumentId(prefix: string): string {
  const randomSuffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  return sanitizeId(`${prefix}_${Date.now()}_${randomSuffix}`, 64);
}

export class FirestoreLearningRepository implements LearningRepository {
  private readonly initializedProfileUids = new Set<string>();

  get isConfigured(): boolean {
    return Boolean(getFirebaseRuntime()?.db);
  }

  async loadUserProfile(uid: string): Promise<Partial<UserState> | null> {
    const runtime = getFirebaseRuntime();
    if (!runtime) return null;

    const safeUid = sanitizeId(uid);
    const path = `users/${safeUid}`;
    try {
      const snap = await getDoc(doc(runtime.db, 'users', safeUid));
      if (!snap.exists()) return null;

      this.initializedProfileUids.add(safeUid);
      const data = snap.data();
      return {
        displayName: String(data.displayName || 'Learner'),
        nativeLang: data.nativeLang as LangCode,
        targetLang: data.targetLang as LangCode,
        level: data.level as CefrLevel,
        goal: data.goal as LearningGoal,
        completedUnits: Array.isArray(data.completedUnits) ? data.completedUnits : [],
        quizHistory: Array.isArray(data.quizHistory) ? data.quizHistory : [],
        savedNotes: Array.isArray(data.savedNotes) ? data.savedNotes : [],
        correctionsGiven: Number(data.correctionsGiven || 0),
        correctionsReceived: Number(data.correctionsReceived || 0),
      };
    } catch (error) {
      throwSanitizedFirestoreError(error, 'get', path);
    }
  }

  async saveUserProfile(state: UserState): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime || !runtime.auth.currentUser || state.isDemo) return;

    const uid = runtime.auth.currentUser.uid;
    const path = `users/${uid}`;
    const ref = doc(runtime.db, 'users', uid);

    const boundedCompleted = state.completedUnits.slice(0, 50);
    const boundedQuiz = state.quizHistory.slice(-100);
    const boundedNotes = state.savedNotes.slice(0, 200);
    const safeName = (state.displayName || 'Learner').trim().slice(0, 80) || 'Learner';
    const profilePayload = {
      displayName: safeName,
      nativeLang: state.nativeLang,
      targetLang: state.targetLang,
      level: state.level,
      goal: state.goal,
      completedUnits: boundedCompleted,
      quizHistory: boundedQuiz,
      savedNotes: boundedNotes,
      correctionsGiven: Math.max(0, Math.floor(state.correctionsGiven)),
      correctionsReceived: Math.max(0, Math.floor(state.correctionsReceived)),
      updatedAt: serverTimestamp(),
    };

    try {
      let exists = this.initializedProfileUids.has(uid);
      if (!exists) {
        const existingSnap = await getDoc(ref);
        exists = existingSnap.exists();
      }

      if (!exists) {
        await setDoc(ref, {
          uid,
          ...profilePayload,
          createdAt: serverTimestamp(),
        });
        this.initializedProfileUids.add(uid);
      } else {
        await updateDoc(ref, profilePayload);
      }

      const peerRef = doc(runtime.db, 'publicPeers', uid);
      await setDoc(
        peerRef,
        {
          uid,
          displayName: safeName,
          city: 'LexiPair',
          nativeLang: state.nativeLang,
          targetLang: state.targetLang,
          level: state.level,
          goal: state.goal,
          bio: `${state.level} learner practicing ${state.targetLang.toUpperCase()}`,
          activeUnitId: `${state.targetLang}-u1`,
          isPublic: true,
          updatedAt: serverTimestamp(),
        },
        { merge: false }
      );
    } catch (error) {
      throwSanitizedFirestoreError(error, 'write', path);
    }
  }

  subscribePublicPeers(
    currentUid: string,
    onPeers: (peers: PeerProfile[]) => void
  ): UnsubscribeFn {
    const runtime = getFirebaseRuntime();
    if (!runtime || !runtime.auth.currentUser) return () => {};

    const path = 'publicPeers';
    const q = query(collection(runtime.db, path), where('isPublic', '==', true), limit(24));

    return onSnapshot(
      q,
      (snapshot) => {
        const list: PeerProfile[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.uid === currentUid) return;
          const name = String(d.displayName || 'Learner');
          list.push({
            uid: String(d.uid),
            displayName: name,
            city: String(d.city || 'Online'),
            initials: name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase(),
            nativeLang: d.nativeLang as LangCode,
            targetLang: d.targetLang as LangCode,
            level: d.level as CefrLevel,
            goal: d.goal as LearningGoal,
            bio: { tr: String(d.bio || ''), en: String(d.bio || '') },
            activeUnitId: String(d.activeUnitId || `${d.targetLang}-u1`),
            isRealUser: true,
            onlineLabel: { tr: 'Canlı öğrenci · Senkronize', en: 'Live learner · Synced' },
          });
        });
        onPeers(list);
      },
      (error) => {
        console.error('[Firestore] Public peer subscription error:', error.code ?? error.message);
      }
    );
  }

  async ensurePracticeRoom(
    roomId: string,
    participantIds: string[],
    targetLang: LangCode,
    unitId: string
  ): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime || !runtime.auth.currentUser) return;

    const safeRoomId = sanitizeId(roomId);
    const path = `practiceRooms/${safeRoomId}`;
    const ref = doc(runtime.db, 'practiceRooms', safeRoomId);

    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          creatorId: runtime.auth.currentUser.uid,
          participantIds: participantIds.slice(0, 2),
          targetLang,
          unitId: unitId.slice(0, 64),
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      throwSanitizedFirestoreError(error, 'create', path);
    }
  }

  subscribeRoomMessages(
    roomId: string,
    currentUid: string,
    onMessages: (messages: ChatMessage[]) => void
  ): UnsubscribeFn {
    const runtime = getFirebaseRuntime();
    if (!runtime || !runtime.auth.currentUser) return () => {};

    const safeRoomId = sanitizeId(roomId);
    const path = `practiceRooms/${safeRoomId}/messages`;
    const q = query(
      collection(runtime.db, path),
      where('participantIds', 'array-contains', currentUid),
      orderBy('createdAt', 'asc'),
      limit(100)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const msgs: ChatMessage[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          msgs.push({
            id: docSnap.id,
            roomId: safeRoomId,
            senderId: String(d.senderId),
            senderName: String(d.senderName || 'Learner'),
            isSelf: d.senderId === currentUid,
            text: String(d.text || ''),
            transliteration: d.transliteration ? String(d.transliteration) : undefined,
            correction: (d.correction as InlineCorrection | null) ?? null,
            createdAt: isoFromTimestamp(d.createdAt),
          });
        });
        onMessages(msgs);
      },
      (error) => {
        console.error('[Firestore] Room message subscription error:', error.code ?? error.message);
      }
    );
  }

  async sendRoomMessage(
    roomId: string,
    participantIds: string[],
    senderName: string,
    text: string
  ): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime || !runtime.auth.currentUser) return;

    const safeRoomId = sanitizeId(roomId);
    const msgId = createDocumentId('msg');
    const path = `practiceRooms/${safeRoomId}/messages/${msgId}`;

    try {
      await setDoc(doc(runtime.db, 'practiceRooms', safeRoomId, 'messages', msgId), {
        roomId: safeRoomId,
        participantIds: participantIds.slice(0, 2),
        senderId: runtime.auth.currentUser.uid,
        senderName: senderName.trim().slice(0, 80) || 'Learner',
        text: text.trim().slice(0, 1200),
        correction: null,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      throwSanitizedFirestoreError(error, 'create', path);
    }
  }

  async attachMessageCorrection(
    roomId: string,
    messageId: string,
    correction: InlineCorrection
  ): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime || !runtime.auth.currentUser) return;

    const safeRoomId = sanitizeId(roomId);
    const safeMsgId = sanitizeId(messageId);
    const path = `practiceRooms/${safeRoomId}/messages/${safeMsgId}`;

    try {
      await updateDoc(doc(runtime.db, 'practiceRooms', safeRoomId, 'messages', safeMsgId), {
        correction: {
          original: correction.original.slice(0, 1200),
          corrected: correction.corrected.slice(0, 1200),
          explanation: correction.explanation.slice(0, 600),
          authorName: correction.authorName.slice(0, 80),
          authorId: runtime.auth.currentUser.uid,
        },
      });
    } catch (error) {
      throwSanitizedFirestoreError(error, 'update', path);
    }
  }

  subscribeCommunityPosts(onPosts: (posts: CommunityPost[]) => void): UnsubscribeFn {
    const runtime = getFirebaseRuntime();
    if (!runtime || !runtime.auth.currentUser) return () => {};

    const path = 'communityPosts';
    const q = query(
      collection(runtime.db, path),
      where('visibility', '==', 'public'),
      orderBy('createdAt', 'desc'),
      limit(30)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const posts: CommunityPost[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          posts.push({
            id: docSnap.id,
            authorId: String(d.authorId),
            authorName: String(d.authorName || 'Learner'),
            authorNativeLang: d.authorNativeLang as LangCode,
            targetLang: d.targetLang as LangCode,
            unitId: String(d.unitId),
            unitTitle: String(d.unitTitle),
            promptText: String(d.promptText),
            body: String(d.body),
            createdAt: isoFromTimestamp(d.createdAt),
            corrections: [],
          });
        });
        onPosts(posts);
      },
      (error) => {
        console.error('[Firestore] Community post subscription error:', error.code ?? error.message);
      }
    );
  }

  async publishCommunityPost(post: PublishCommunityPostInput): Promise<string> {
    const runtime = getFirebaseRuntime();
    if (!runtime || !runtime.auth.currentUser) {
      throw new Error('NOT_AUTHENTICATED');
    }

    const postId = createDocumentId('post');
    const path = `communityPosts/${postId}`;

    try {
      await setDoc(doc(runtime.db, 'communityPosts', postId), {
        authorId: runtime.auth.currentUser.uid,
        authorName: post.authorName.trim().slice(0, 80) || 'Learner',
        authorNativeLang: post.authorNativeLang,
        targetLang: post.targetLang,
        unitId: post.unitId.slice(0, 64),
        unitTitle: post.unitTitle.slice(0, 140),
        promptText: post.promptText.slice(0, 400),
        body: post.body.trim().slice(0, 1500),
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return postId;
    } catch (error) {
      throwSanitizedFirestoreError(error, 'create', path);
    }
  }

  async addCommunityCorrection(
    postId: string,
    correction: Omit<CommunityCorrection, 'id' | 'createdAt' | 'postId' | 'authorId'>
  ): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime || !runtime.auth.currentUser) return;

    const safePostId = sanitizeId(postId);
    const corrId = createDocumentId('corr');
    const path = `communityPosts/${safePostId}/corrections/${corrId}`;

    try {
      await setDoc(doc(runtime.db, 'communityPosts', safePostId, 'corrections', corrId), {
        postId: safePostId,
        authorId: runtime.auth.currentUser.uid,
        authorName: correction.authorName.trim().slice(0, 80) || 'Learner',
        originalText: correction.originalText.slice(0, 1500),
        correctedText: correction.correctedText.slice(0, 1500),
        explanation: correction.explanation.slice(0, 600),
        isAi: Boolean(correction.isAi),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      throwSanitizedFirestoreError(error, 'create', path);
    }
  }
}
