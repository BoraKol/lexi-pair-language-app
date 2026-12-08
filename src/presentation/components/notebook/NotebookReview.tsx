import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookMarked,
  Layers,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useNowTick } from '../../../application/hooks/useNowTick';
import { EASE_OUT_EXPO, FILTER_LANG_OPTIONS, LANG_CODES } from '../../../domain/constants/language';
import { computeNotebookMastery } from '../../../domain/engine/analyticsEngine';
import { countDueNotes, sortNotesForReview } from '../../../domain/engine/srsEngine';
import type { LangCode, SavedNote, SrsRating, UiLang } from '../../../domain/types/language';
import { LANGUAGE_META, UI_COPY } from '../../i18n/uiCopy';
import { RetentionRateChart } from './RetentionRateChart';

interface NotebookReviewProps {
  uiLang: UiLang;
  targetLang: LangCode;
  notes: SavedNote[];
  onAddNote: (note: {
    lang: LangCode;
    front: string;
    transliteration?: string;
    back: string;
    note?: string;
  }) => void;
  onDeleteNote: (id: string) => void;
  onRateNote: (id: string, rating: SrsRating) => void;
  openReviewTrigger?: number;
}

export function NotebookReview({
  uiLang,
  targetLang,
  notes,
  onAddNote,
  onDeleteNote,
  onRateNote,
  openReviewTrigger = 0,
}: NotebookReviewProps) {
  const copy = UI_COPY[uiLang].notebook;
  const nowMs = useNowTick(60_000);
  const [view, setView] = useState<'notes' | 'review'>(() =>
    openReviewTrigger > 0 ? 'review' : 'notes'
  );

  const [filterLang, setFilterLang] = useState<'all' | LangCode>('all');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newLang, setNewLang] = useState<LangCode>(targetLang);
  const [front, setFront] = useState('');
  const [translit, setTranslit] = useState('');
  const [back, setBack] = useState('');
  const [tip, setTip] = useState('');
  const [formError, setFormError] = useState('');

  const [reviewIndex, setReviewIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [sessionRatedIds, setSessionRatedIds] = useState<string[]>([]);

  const scopedNotes = useMemo(
    () => (filterLang === 'all' ? notes : notes.filter((n) => n.lang === filterLang)),
    [notes, filterLang]
  );

  const dueCount = useMemo(() => countDueNotes(notes), [notes]);
  const mastery = useMemo(() => computeNotebookMastery(scopedNotes), [scopedNotes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (filterLang !== 'all' && n.lang !== filterLang) return false;
      if (!q) return true;
      return (
        n.front.toLowerCase().includes(q) ||
        n.back.toLowerCase().includes(q) ||
        Boolean(n.note && n.note.toLowerCase().includes(q)) ||
        Boolean(n.transliteration && n.transliteration.toLowerCase().includes(q))
      );
    });
  }, [notes, filterLang, search]);

  const reviewDeck = useMemo(() => sortNotesForReview(scopedNotes), [scopedNotes]);

  const remainingDeck = useMemo(
    () => reviewDeck.filter((n) => !sessionRatedIds.includes(n.id)),
    [reviewDeck, sessionRatedIds]
  );

  const activeCard = remainingDeck[reviewIndex] ?? remainingDeck[0];

  const handleCreateNote = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (front.trim().length < 2 || back.trim().length < 2) {
      setFormError(
        uiLang === 'tr'
          ? 'Lütfen hem hedef ifadeyi hem de anlamını gir.'
          : 'Please enter both the target phrase and its meaning.'
      );
      return;
    }

    onAddNote({
      lang: newLang,
      front: front.trim(),
      transliteration: translit.trim() || undefined,
      back: back.trim(),
      note: tip.trim() || undefined,
    });
    setFront('');
    setTranslit('');
    setBack('');
    setTip('');
    setShowAddForm(false);
  };

  const handleRate = useCallback(
    (rating: SrsRating) => {
      if (!activeCard) return;
      onRateNote(activeCard.id, rating);
      setSessionRatedIds((prev) => [...prev, activeCard.id]);
      setRevealed(false);
      setReviewIndex(0);
    },
    [activeCard, onRateNote]
  );

  useEffect(() => {
    if (view !== 'review' || !activeCard) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (!revealed && (event.key === ' ' || event.key === 'Enter')) {
        event.preventDefault();
        setRevealed(true);
        return;
      }

      if (revealed) {
        if (event.key === '1') {
          event.preventDefault();
          handleRate('hard');
        } else if (event.key === '2') {
          event.preventDefault();
          handleRate('good');
        } else if (event.key === '3') {
          event.preventDefault();
          handleRate('easy');
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [view, activeCard, revealed, handleRate]);

  const sourceLabel = (source: SavedNote['source']): string => {
    const map: Record<SavedNote['source'], { tr: string; en: string }> = {
      lesson: { tr: 'Ders', en: 'Lesson' },
      chat: { tr: 'Pratik Odası', en: 'Practice Room' },
      'quiz-mistake': { tr: 'Quiz Tekrarı', en: 'Quiz Mistake' },
      custom: { tr: 'Kişisel Not', en: 'Personal Note' },
    };
    return map[source][uiLang];
  };

  return (
    <section aria-labelledby="notebook-heading" className="space-y-8">
      <div className="flex flex-col gap-5 border-b border-[#E7E5E0] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#0F766E] tabular-nums">
            {copy.totalNotes}: {notes.length} · {copy.dueCount}:{' '}
            <span className="text-[#D97706]">{dueCount}</span>
          </p>
          <h1 id="notebook-heading" className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#111827]">
            {copy.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">{copy.subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label={uiLang === 'tr' ? 'Defter görünümü' : 'Notebook view'}
          className="flex items-center gap-1 rounded-lg border border-[#E7E5E0] bg-white p-1 w-fit"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'notes'}
            onClick={() => setView('notes')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              view === 'notes' ? 'bg-[#0F766E] text-white' : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.tabNotes}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'review'}
            onClick={() => {
              setView('review');
              setRevealed(false);
            }}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              view === 'review' ? 'bg-[#0F766E] text-white' : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {copy.tabReview} ({dueCount})
            </span>
          </button>
        </div>
      </div>

      {notes.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="studio-card flex flex-col justify-between rounded-2xl border border-[#E7E5E0] bg-white p-5 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
                <span className="font-semibold text-[#111827]">
                  {uiLang === 'tr' ? 'Kelime Hakimiyet Dağılımı' : 'Vocabulary Mastery Distribution'}
                </span>
                <span className="text-[11px] text-[#4B5563]">
                  {mastery.total} {uiLang === 'tr' ? 'kayıtlı kart' : 'saved cards'}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4B5563] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#0F766E]" aria-hidden="true" />
                  {uiLang === 'tr' ? 'Öğrenildi' : 'Mastered'}:{' '}
                  <strong className="text-[#111827]">{mastery.mastered}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
                  {uiLang === 'tr' ? 'Pekiştiriliyor' : 'Learning'}:{' '}
                  <strong className="text-[#111827]">{mastery.learning}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
                  {uiLang === 'tr' ? 'Tekrar Bekliyor' : 'Due Now'}:{' '}
                  <strong className="text-[#111827]">{mastery.due}</strong>
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#E7E5E0]">
                {mastery.total > 0 && mastery.mastered > 0 && (
                  <div
                    className="h-full bg-[#0F766E] transition-all duration-300"
                    style={{ width: `${(mastery.mastered / mastery.total) * 100}%` }}
                  />
                )}
                {mastery.total > 0 && mastery.learning > 0 && (
                  <div
                    className="h-full bg-[#D97706] transition-all duration-300"
                    style={{ width: `${(mastery.learning / mastery.total) * 100}%` }}
                  />
                )}
              </div>
              <p className="text-[11px] text-[#6B7280] tabular-nums">
                {uiLang === 'tr'
                  ? 'Düzenli tekrar yaptıkça kartlarının aralıkları uzar ve kalıcı hafızaya geçer.'
                  : 'Regular reviews lengthen card intervals and move phrases into lasting memory.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <RetentionRateChart notes={scopedNotes} uiLang={uiLang} />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label={uiLang === 'tr' ? 'Not dil filtresi' : 'Note language filter'}
          className="flex items-center gap-1 rounded-lg border border-[#E7E5E0] bg-white p-1 w-fit"
        >
          {FILTER_LANG_OPTIONS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setFilterLang(code);
                setSessionRatedIds([]);
                setRevealed(false);
              }}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterLang === code
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {code === 'all' ? (uiLang === 'tr' ? 'Tümü' : 'All') : LANGUAGE_META[code].shortCode}
            </button>
          ))}
        </div>

        {view === 'notes' && (
          <div className="flex flex-1 sm:max-w-md items-center gap-2.5">
            <label className="relative flex-1 min-w-0">
              <span className="sr-only">{copy.searchPlaceholder}</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full rounded-lg border border-[#E7E5E0] bg-white py-2 pl-9 pr-3 text-sm text-[#111827]"
              />
            </label>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.addCustom}</span>
            </button>
          </div>
        )}
      </div>

      {view === 'notes' && showAddForm && (
        <form
          onSubmit={handleCreateNote}
          className="rounded-2xl border border-[#0F766E]/30 bg-white p-5 sm:p-6 space-y-4"
          noValidate
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-lg font-semibold text-[#111827]">{copy.addCustom}</h2>
            <select
              aria-label={uiLang === 'tr' ? 'Not dili' : 'Note language'}
              value={newLang}
              onChange={(e) => setNewLang(e.target.value as LangCode)}
              className="rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#111827]"
            >
              {LANG_CODES.map((c) => (
                <option key={c} value={c}>
                  {LANGUAGE_META[c].nativeName}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-[#4B5563]">{copy.frontLabel}</span>
              <input
                type="text"
                value={front}
                onChange={(e) => setFront(e.target.value)}
                placeholder="Örn. Die Rechnung, bitte"
                className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111827]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#4B5563]">{copy.backLabel}</span>
              <input
                type="text"
                value={back}
                onChange={(e) => setBack(e.target.value)}
                placeholder="Örn. Hesap, lütfen"
                className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111827]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#4B5563]">{copy.translitLabel}</span>
              <input
                type="text"
                value={translit}
                onChange={(e) => setTranslit(e.target.value)}
                placeholder="di reh-nung bi-te"
                className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 font-mono text-xs text-[#111827]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#4B5563]">{copy.noteLabel}</span>
              <input
                type="text"
                value={tip}
                onChange={(e) => setTip(e.target.value)}
                placeholder={uiLang === 'tr' ? 'Kısa gramer notu...' : 'Short grammar tip...'}
                className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111827]"
              />
            </label>
          </div>

          {formError && (
            <p role="alert" className="text-xs text-[#B91C1C]">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg px-3.5 py-2 text-xs font-semibold text-[#4B5563] cursor-pointer"
            >
              {UI_COPY[uiLang].practice.cancel}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59] cursor-pointer"
            >
              {copy.saveCustom}
            </button>
          </div>
        </form>
      )}

      {view === 'notes' &&
        (filteredNotes.length === 0 ? (
          <div className="rounded-2xl border border-[#E7E5E0] bg-white p-10 text-center text-sm text-[#4B5563]">
            {copy.emptyNotes}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredNotes.map((item) => {
              const isDue = new Date(item.nextReviewAt).getTime() <= nowMs;
              return (
                <article
                  key={item.id}
                  className="studio-card flex flex-col justify-between rounded-2xl border border-[#E7E5E0] bg-white p-5 transition-colors hover:border-[#0F766E]/35"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[#4B5563] tabular-nums">
                          <span className="font-semibold text-[#0F766E]">
                            {LANGUAGE_META[item.lang].shortCode}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{sourceLabel(item.source)}</span>
                          <span aria-hidden="true"> · </span>
                          <span className={isDue ? 'font-semibold text-[#D97706]' : ''}>
                            {isDue
                              ? uiLang === 'tr'
                                ? 'Bugün tekrar'
                                : 'Due today'
                              : uiLang === 'tr'
                                ? `${item.intervalDays} gün aralık`
                                : `${item.intervalDays}d interval`}
                          </span>
                        </p>
                        <h3 className="mt-1.5 text-base font-semibold text-[#111827]">
                          {item.front}
                        </h3>
                        {item.transliteration && (
                          <p className="mt-0.5 font-mono text-xs text-[#0F766E]">
                            {item.transliteration}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteNote(item.id)}
                        aria-label={`${uiLang === 'tr' ? 'Sil' : 'Delete'}: ${item.front}`}
                        className="rounded-lg p-1.5 text-[#9CA3AF] hover:bg-[#FEF2F2] hover:text-[#B91C1C] transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-2.5 text-sm font-medium text-[#111827]">{item.back}</p>
                    {item.note && (
                      <p className="mt-2 border-t border-[#E7E5E0] pt-2 text-xs leading-relaxed text-[#4B5563]">
                        {item.note}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ))}

      {view === 'review' && (
        <div className="mx-auto max-w-xl">
          {reviewDeck.length === 0 ? (
            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-10 text-center text-sm text-[#4B5563]">
              {copy.emptyNotes}
            </div>
          ) : !activeCard ? (
            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-8 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[#111827]">
                {copy.reviewComplete}
              </h2>
              <p className="mt-2 text-sm text-[#4B5563] tabular-nums">
                {sessionRatedIds.length} / {reviewDeck.length}{' '}
                {uiLang === 'tr' ? 'kart güncellendi.' : 'cards updated.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSessionRatedIds([]);
                  setReviewIndex(0);
                  setRevealed(false);
                }}
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{copy.restartReview}</span>
              </button>
            </div>
          ) : (
            <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between text-xs font-semibold text-[#4B5563] tabular-nums">
                <span className="text-[#0F766E]">
                  {LANGUAGE_META[activeCard.lang].nativeName} · {sourceLabel(activeCard.source)}
                </span>
                <span>
                  {sessionRatedIds.length + 1} / {reviewDeck.length}
                </span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E7E5E0]">
                <div
                  className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                  style={{ width: `${(sessionRatedIds.length / reviewDeck.length) * 100}%` }}
                />
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeCard.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18, ease: [...EASE_OUT_EXPO] }}
                  className="my-8 text-center"
                >
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#111827]">
                    {activeCard.front}
                  </p>
                  {activeCard.transliteration && (
                    <p className="mt-2 font-mono text-sm text-[#0F766E]">
                      {activeCard.transliteration}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>

              {!revealed ? (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-3 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
                >
                  <span>{copy.revealAnswer}</span>
                  <kbd className="hidden sm:inline-block rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-medium">
                    Space
                  </kbd>
                </button>
              ) : (
                <div className="space-y-5 border-t border-[#E7E5E0] pt-5">
                  <div className="text-center">
                    <p className="text-base font-semibold text-[#111827]">{activeCard.back}</p>
                    {activeCard.note && (
                      <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
                        {activeCard.note}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleRate('hard')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-2.5 py-2.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                    >
                      <span>{copy.rateHard}</span>
                      <kbd className="hidden sm:inline-block rounded bg-[#B91C1C]/10 px-1.5 py-0.5 font-mono text-[10px]">
                        1
                      </kbd>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate('good')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] px-2.5 py-2.5 text-xs font-semibold text-[#B45309] hover:bg-[#FEF3C7] transition-colors cursor-pointer"
                    >
                      <span>{copy.rateGood}</span>
                      <kbd className="hidden sm:inline-block rounded bg-[#D97706]/15 px-1.5 py-0.5 font-mono text-[10px]">
                        2
                      </kbd>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate('easy')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#047857]/30 bg-[#ECFDF5] px-2.5 py-2.5 text-xs font-semibold text-[#047857] hover:bg-[#D1FAE5] transition-colors cursor-pointer"
                    >
                      <span>{copy.rateEasy}</span>
                      <kbd className="hidden sm:inline-block rounded bg-[#047857]/15 px-1.5 py-0.5 font-mono text-[10px]">
                        3
                      </kbd>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
