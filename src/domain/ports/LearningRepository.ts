import type {
  ChatMessage,
  CommunityCorrection,
  CommunityPost,
  InlineCorrection,
  LangCode,
  PeerProfile,
  UserState,
} from '../types/language';
import type { UnsubscribeFn } from './AuthGateway';

export interface PublishCommunityPostInput {
  authorName: string;
  authorNativeLang: LangCode;
  targetLang: LangCode;
  unitId: string;
  unitTitle: string;
  promptText: string;
  body: string;
}

export interface LearningRepository {
  readonly isConfigured: boolean;
  loadUserProfile(uid: string): Promise<Partial<UserState> | null>;
  saveUserProfile(state: UserState): Promise<void>;
  subscribePublicPeers(currentUid: string, onPeers: (peers: PeerProfile[]) => void): UnsubscribeFn;
  ensurePracticeRoom(
    roomId: string,
    participantIds: string[],
    targetLang: LangCode,
    unitId: string
  ): Promise<void>;
  subscribeRoomMessages(
    roomId: string,
    currentUid: string,
    onMessages: (messages: ChatMessage[]) => void
  ): UnsubscribeFn;
  sendRoomMessage(
    roomId: string,
    participantIds: string[],
    senderName: string,
    text: string
  ): Promise<void>;
  attachMessageCorrection(
    roomId: string,
    messageId: string,
    correction: InlineCorrection
  ): Promise<void>;
  subscribeCommunityPosts(onPosts: (posts: CommunityPost[]) => void): UnsubscribeFn;
  publishCommunityPost(post: PublishCommunityPostInput): Promise<string>;
  addCommunityCorrection(
    postId: string,
    correction: Omit<CommunityCorrection, 'id' | 'createdAt' | 'postId' | 'authorId'>
  ): Promise<void>;
}
