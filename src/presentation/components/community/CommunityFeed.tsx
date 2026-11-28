import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Loader2, PenLine, Send, Sparkles, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { appServices } from '../../../application/services/appContainer';
import { FILTER_LANG_OPTIONS } from '../../../domain/constants/language';
import type {
  CefrLevel,
  CommunityCorrection,
  CommunityPost,
  LangCode,
  UiLang,
  Unit,
} from '../../../domain/types/language';
import { getUnitsByLang } from '../../../infrastructure/data/curriculum';
import { LANGUAGE_META, UI_COPY } from '../../i18n/uiCopy';
import { InlineDiffView } from '../common/InlineDiffView';

interface CommunityFeedProps {
  uiLang: UiLang;
  targetLang: LangCode;
  userLevel: CefrLevel;
  userName: string;
  userUid: string;
  posts: CommunityPost[];
  onPublishPost: (unit: Unit, body: string) => Promise<void>;
  onAddCorrection: (
    postId: string,
    correction: Omit<CommunityCorrection, 'id' | 'createdAt' | 'postId' | 'authorId'>
  ) => Promise<void>;
  onSavePhrase: (front: string, back: string, lang: LangCode, unitId?: string) => void;
}

export function CommunityFeed({
  uiLang,
  targetLang,
  userLevel,
  userName,
  userUid,
  posts,
  onPublishPost,
  onAddCorrection,
  onSavePhrase,
}: CommunityFeedProps) {
  const copy = UI_COPY[uiLang].community;
  const units = useMemo(() => getUnitsByLang(targetLang), [targetLang]);

  const [filterLang, setFilterLang] = useState<'all' | LangCode>('all');
  const [composerUnitId, setComposerUnitId] = useState<string>(units[0].id);
  const [body, setBody] = useState('');
  const [formError, setFormError] = useState('');
  const [publishing, setPublishing] = useState(false);

  const [openCorrectionPostId, setOpenCorrectionPostId] = useState<string | null>(null);
  const [corrText, setCorrText] = useState('');
  const [corrNote, setCorrNote] = useState('');
  const [corrError, setCorrError] = useState('');
  const [aiLoadingPostId, setAiLoadingPostId] = useState<string | null>(null);

  const feedbackAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      feedbackAbortRef.current?.abort();
      appServices.speech.cancel();
    };
  }, []);

  const selectedUnit = units.find((u) => u.id === composerUnitId) ?? units[0];

  const filteredPosts = useMemo(
    () => (filterLang === 'all' ? posts : posts.filter((p) => p.targetLang === filterLang)),
    [filterLang, posts]
  );

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (body.trim().length < 10) {
      setFormError(
        uiLang === 'tr'
          ? 'Paylaşmak için en az 10 karakterlik bir metin yaz.'
          : 'Please write at least 10 characters before publishing.'
      );
      return;
    }

    setPublishing(true);
    try {
      await onPublishPost(selectedUnit, body.trim());
      setBody('');
    } finally {
      setPublishing(false);
    }
  };

  const handleOpenCorrection = (post: CommunityPost) => {
    setOpenCorrectionPostId(post.id);
    setCorrText(post.body);
    setCorrNote('');
    setCorrError('');
  };

  const handleSubmitPeerCorrection = async (post: CommunityPost) => {
    setCorrError('');
    if (!corrText.trim()) {
      setCorrError(uiLang === 'tr' ? 'Düzeltilmiş metin boş olamaz.' : 'Corrected text is required.');
      return;
    }
    if (corrNote.trim().length < 3) {
      setCorrError(
        uiLang === 'tr' ? 'Kısa bir geri bildirim notu ekle.' : 'Please include a short note.'
      );
      return;
    }

    await onAddCorrection(post.id, {
      authorName: userName,
      originalText: post.body,
      correctedText: corrText.trim(),
      explanation: corrNote.trim(),
      isAi: false,
    });
    setOpenCorrectionPostId(null);
  };

  const handleRequestAiFeedback = async (post: CommunityPost) => {
    feedbackAbortRef.current?.abort();
    const controller = new AbortController();
    feedbackAbortRef.current = controller;

    setAiLoadingPostId(post.id);
    try {
      const fb = await appServices.tutor.requestWritingFeedback(
        {
          targetLang: post.targetLang,
          uiLang,
          level: userLevel,
          promptText: post.promptText,
          submission: post.body,
        },
        controller.signal
      );

      if (controller.signal.aborted) return;

      await onAddCorrection(post.id, {
        authorName: uiLang === 'tr' ? 'LexiPair Rehber' : 'LexiPair Coach',
        originalText: fb.originalText,
        correctedText: fb.correctedText,
        explanation: fb.explanation,
        grammarTip: fb.grammarTip,
        isAi: true,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      console.error('[CommunityFeed] Quick writing feedback error:', err);
      toast.error(
        uiLang === 'tr'
          ? 'Hızlı geri bildirim şu an alınamadı. Topluluk üyeleri düzeltme bırakabilir.'
          : 'Quick feedback is temporarily unavailable. Community learners can still leave corrections.'
      );
    } finally {
      if (feedbackAbortRef.current === controller) {
        feedbackAbortRef.current = null;
        setAiLoadingPostId(null);
      }
    }
  };

  return (
    <section aria-labelledby="community-heading" className="space-y-8">
      <div className="flex flex-col gap-5 border-b border-[#E7E5E0] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 id="community-heading" className="font-serif text-2xl sm:text-3xl font-semibold text-[#111827]">
            {copy.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">{copy.subtitle}</p>
        </div>

        <div
          role="group"
          aria-label={uiLang === 'tr' ? 'Dil filtresi' : 'Language filter'}
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E7E5E0] bg-white p-1 w-fit"
        >
          {FILTER_LANG_OPTIONS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setFilterLang(code)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterLang === code
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {code === 'all'
                ? uiLang === 'tr'
                  ? 'Tümü'
                  : 'All'
                : LANGUAGE_META[code].shortCode}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handlePublish}
        className="rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6"
        noValidate
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#111827]">{copy.newPostTitle}</h2>
          <select
            aria-label={copy.selectUnit}
            value={selectedUnit.id}
            onChange={(e) => setComposerUnitId(e.target.value)}
            className="w-full sm:w-auto rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#111827]"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {LANGUAGE_META[u.lang].shortCode} ·{' '}
                {uiLang === 'tr' ? `Ünite ${u.order}` : `Unit ${u.order}`} — {u.title[uiLang]}
              </option>
            ))}
          </select>
        </div>

        <p className="mt-3 text-xs text-[#4B5563]">
          <span className="font-semibold text-[#0F766E]">
            {uiLang === 'tr' ? 'Görev:' : 'Prompt:'}
          </span>{' '}
          {selectedUnit.writingPrompt[uiLang]}
        </p>

        <label className="mt-3 block">
          <span className="sr-only">{copy.bodyLabel}</span>
          <textarea
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={copy.bodyPlaceholder}
            className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-3.5 text-sm text-[#111827]"
          />
        </label>

        {formError && (
          <p role="alert" className="mt-2 text-xs text-[#B91C1C]">
            {formError}
          </p>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={publishing}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#115E59] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.publishPost}</span>
          </button>
        </div>
      </form>

      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-[#E7E5E0] bg-white p-10 text-center text-sm text-[#4B5563]">
          {copy.noPosts}
        </div>
      ) : (
        <div className="space-y-5">
          {filteredPosts.map((post) => {
            const isOwn = post.authorId === userUid;
            const isEditing = openCorrectionPostId === post.id;
            const isAiLoading = aiLoadingPostId === post.id;

            return (
              <article
                key={post.id}
                className="rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                      <span className="font-semibold text-[#111827]">{post.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {uiLang === 'tr' ? 'Ana Dili' : 'Native'}:{' '}
                        {LANGUAGE_META[post.authorNativeLang].shortCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#0F766E]">
                        {LANGUAGE_META[post.targetLang].nativeName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{post.unitTitle}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#4B5563]">{post.promptText}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => appServices.speech.speak(post.body, post.targetLang)}
                    aria-label={`${UI_COPY[uiLang].learn.listen}: ${post.body}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{UI_COPY[uiLang].learn.listen}</span>
                  </button>
                </div>

                <p className="mt-4 break-words rounded-xl bg-[#FAF9F6] p-4 text-base leading-relaxed text-[#111827]">
                  {post.body}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#4B5563] tabular-nums">
                    {post.corrections.length} {copy.correctionsCount}
                  </span>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isAiLoading}
                      onClick={() => handleRequestAiFeedback(post)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#0F766E] hover:border-[#0F766E] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                    >
                      {isAiLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {isAiLoading
                          ? copy.aiLoading
                          : isOwn
                            ? copy.aiFeedback
                            : uiLang === 'tr'
                              ? 'Hızlı Geri Bildirim'
                              : 'Quick Feedback'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenCorrection(post)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.writeCorrection}</span>
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-4 rounded-xl border border-[#0F766E]/30 bg-[#FAF9F6] p-4 space-y-3">
                    <label className="block">
                      <span className="text-xs font-semibold text-[#4B5563]">
                        {UI_COPY[uiLang].practice.correctedTextLabel}
                      </span>
                      <textarea
                        rows={2}
                        value={corrText}
                        onChange={(e) => setCorrText(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-white p-2.5 text-sm text-[#111827]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-[#4B5563]">
                        {UI_COPY[uiLang].practice.reasonLabel}
                      </span>
                      <input
                        type="text"
                        value={corrNote}
                        onChange={(e) => setCorrNote(e.target.value)}
                        placeholder={UI_COPY[uiLang].practice.reasonPlaceholder}
                        className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-white px-3 py-2 text-xs text-[#111827]"
                      />
                    </label>
                    {corrError && (
                      <p role="alert" className="text-xs text-[#B91C1C]">
                        {corrError}
                      </p>
                    )}
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setOpenCorrectionPostId(null)}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#4B5563] cursor-pointer"
                      >
                        {UI_COPY[uiLang].practice.cancel}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSubmitPeerCorrection(post)}
                        className="rounded-lg bg-[#0F766E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59] cursor-pointer"
                      >
                        {UI_COPY[uiLang].practice.submitCorrection}
                      </button>
                    </div>
                  </div>
                )}

                {post.corrections.length > 0 && (
                  <div className="mt-4 space-y-2.5">
                    {post.corrections.map((corr) => (
                      <InlineDiffView
                        key={corr.id}
                        original={corr.originalText}
                        corrected={corr.correctedText}
                        explanation={corr.explanation}
                        grammarTip={corr.grammarTip}
                        authorName={corr.authorName}
                        isAi={corr.isAi}
                        uiLang={uiLang}
                        onSaveCorrection={() =>
                          onSavePhrase(
                            corr.correctedText,
                            corr.explanation,
                            post.targetLang,
                            post.unitId
                          )
                        }
                      />
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
