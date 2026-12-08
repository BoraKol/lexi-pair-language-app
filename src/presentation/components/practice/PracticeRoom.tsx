import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  CheckCircle2,
  Loader2,
  PenLine,
  Plus,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { appServices } from '../../../application/services/appContainer';
import { evaluateMissionProgress } from '../../../domain/engine/srsEngine';
import type {
  CefrLevel,
  ChatMessage,
  InlineCorrection,
  PeerProfile,
  UiLang,
  Unit,
} from '../../../domain/types/language';
import { getUnitsByLang } from '../../../infrastructure/data/curriculum';
import { LANGUAGE_META, UI_COPY } from '../../i18n/uiCopy';
import { InlineDiffView } from '../common/InlineDiffView';
import { PeerAvatar } from '../common/PeerAvatar';

interface PracticeRoomProps {
  uiLang: UiLang;
  userUid: string;
  userName: string;
  userLevel: CefrLevel;
  isAuthenticated: boolean;
  peer: PeerProfile;
  initialUnit: Unit;
  initialMode: 'ai' | 'realtime';
  onBack: () => void;
  onSavePhrase: (
    front: string,
    back: string,
    lang: Unit['lang'],
    unitId: string,
    translit?: string
  ) => void;
  onCorrectionGiven: () => void;
  onCorrectionReceived: () => void;
  onStudyActivity?: (minutes: number) => void;
}

function buildOpeningMessage(peer: PeerProfile, unit: Unit): ChatMessage {
  const openings: Record<Unit['lang'], Record<number, { text: string; transliteration?: string }>> = {
    de: {
      1: {
        text: `Hallo! Ich heiße ${peer.displayName} und komme aus ${peer.city}. Wie heißt du und woher kommst du?`,
      },
      2: {
        text: `Guten Tag! Willkommen in unserem Café in ${peer.city}. Was möchten Sie heute bestellen?`,
      },
      3: {
        text: 'Hallo! Hast du am Wochenende Zeit? Treffen wir uns am Bahnhof oder im Museum?',
      },
    },
    ru: {
      1: {
        text: `Привет! Меня зовут ${peer.displayName}. А как тебя зовут и откуда ты?`,
        transliteration: `Privet! Menya zovut ${peer.displayName}. A kak tebya zovut i otkuda ty?`,
      },
      2: {
        text: 'Добрый день! Добро пожаловать в наше кафе. Что вы хотите заказать?',
        transliteration: 'Dobryy den! Dobro pozhalovat v nashe kafe. Chto vy khotite zakazat?',
      },
      3: {
        text: 'Привет! Давай встретимся завтра в центре? Ты знаешь, где находится метро?',
        transliteration: 'Privet! Davay vstretimsya zavtra v tsentre? Ty znayesh, gde nakhoditsya metro?',
      },
    },
    en: {
      1: {
        text: `Hi there! I’m ${peer.displayName} from ${peer.city}. Nice to meet you—what do you do?`,
      },
      2: {
        text: 'Morning! Welcome in. What could I get for you today—coffee, tea, or something to eat?',
      },
      3: {
        text: 'Hey! Are you free this weekend? Shall we meet near the museum on Saturday?',
      },
    },
    tr: {
      1: {
        text: `Merhaba! Benim adım ${peer.displayName}, ${peer.city} şehrindenim. Senin adın ne, nerelisin?`,
      },
      2: {
        text: 'Hoş geldiniz! Bugün kafemizde ne alırsınız — çay, Türk kahvesi ya da tatlı?',
      },
      3: {
        text: 'Merhaba! Hafta sonu müsait misin? Cumartesi sahilde buluşalım mı?',
      },
    },
  };

  const chosen = openings[unit.lang][unit.order] ?? openings[unit.lang][1];
  return {
    id: `open-${unit.id}-${peer.uid}`,
    roomId: `room_${unit.id}_${peer.uid}`,
    senderId: peer.uid,
    senderName: peer.displayName,
    isSelf: false,
    isAiPartner: true,
    text: chosen.text,
    transliteration: chosen.transliteration,
    createdAt: new Date().toISOString(),
  };
}

export function PracticeRoom({
  uiLang,
  userUid,
  userName,
  userLevel,
  isAuthenticated,
  peer,
  initialUnit,
  initialMode,
  onBack,
  onSavePhrase,
  onCorrectionGiven,
  onCorrectionReceived,
  onStudyActivity,
}: PracticeRoomProps) {
  const copy = UI_COPY[uiLang].practice;
  const [unit, setUnit] = useState<Unit>(initialUnit);
  const [mode, setMode] = useState<'ai' | 'realtime'>(initialMode);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildOpeningMessage(peer, initialUnit),
  ]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [aiError, setAiError] = useState('');

  const [correctingMsgId, setCorrectingMsgId] = useState<string | null>(null);
  const [correctedInput, setCorrectedInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [correctionError, setCorrectionError] = useState('');

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const activeRequestRef = useRef<AbortController | null>(null);
  const langUnits = useMemo(() => getUnitsByLang(unit.lang), [unit.lang]);

  const participantIds = useMemo(
    () => Array.from(new Set([userUid, peer.uid])).sort().slice(0, 2),
    [userUid, peer.uid]
  );

  const firestoreRoomId = useMemo(
    () =>
      `room_${participantIds.join('_')}_${unit.id}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120),
    [participantIds, unit.id]
  );

  const canUseLiveFirestore =
    mode === 'realtime' && isAuthenticated && appServices.repository.isConfigured;

  // Cleanup in-flight requests on unmount
  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort();
    };
  }, []);

  const handleSwitchMode = (nextMode: 'ai' | 'realtime') => {
    if (nextMode === mode) return;
    activeRequestRef.current?.abort();
    setSending(false);
    setAiError('');
    setMode(nextMode);
    if (!(nextMode === 'realtime' && isAuthenticated && appServices.repository.isConfigured)) {
      setMessages([buildOpeningMessage(peer, unit)]);
    }
  };

  const handleSwitchUnit = (nextUnit: Unit) => {
    if (nextUnit.id === unit.id) return;
    activeRequestRef.current?.abort();
    setSending(false);
    setAiError('');
    setUnit(nextUnit);
    if (!canUseLiveFirestore) {
      setMessages([buildOpeningMessage(peer, nextUnit)]);
    }
  };

  useEffect(() => {
    if (!canUseLiveFirestore) {
      return;
    }

    let unsub: (() => void) | undefined;
    let active = true;

    void (async () => {
      try {
        await appServices.repository.ensurePracticeRoom(
          firestoreRoomId,
          participantIds,
          unit.lang,
          unit.id
        );
        if (!active) return;
        unsub = appServices.repository.subscribeRoomMessages(
          firestoreRoomId,
          userUid,
          (liveMsgs) => {
            setMessages(liveMsgs.length === 0 ? [buildOpeningMessage(peer, unit)] : liveMsgs);
          }
        );
      } catch (err) {
        console.error('[PracticeRoom] Failed to connect live room:', err);
        toast.error(
          uiLang === 'tr'
            ? 'Canlı oda bağlantısı şu an kurulamadı; Anlık Pratik Partneri ile devam edebilirsin.'
            : 'Could not connect to the live room right now; you can switch to Instant Practice Partner.'
        );
      }
    })();

    return () => {
      active = false;
      unsub?.();
    };
  }, [canUseLiveFirestore, firestoreRoomId, participantIds, peer, uiLang, unit, userUid]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const selfMessageTexts = useMemo(
    () => messages.filter((m) => m.isSelf).map((m) => m.text),
    [messages]
  );

  const missionProgress = useMemo(
    () => evaluateMissionProgress(unit.mission, selfMessageTexts),
    [unit.mission, selfMessageTexts]
  );

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;

    setAiError('');
    setDraft('');

    const selfMsg: ChatMessage = {
      id: `self-${Date.now()}`,
      roomId: firestoreRoomId,
      senderId: userUid,
      senderName: userName,
      isSelf: true,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    if (canUseLiveFirestore) {
      try {
        await appServices.repository.sendRoomMessage(
          firestoreRoomId,
          participantIds,
          userName,
          trimmed
        );
      } catch {
        toast.error(uiLang === 'tr' ? 'Mesaj gönderilemedi.' : 'Failed to send message.');
      }
      return;
    }

    setMessages((prev) => [...prev, selfMsg]);
    onStudyActivity?.(3);

    if (mode === 'realtime') {
      toast.info(
        uiLang === 'tr'
          ? 'Mesajın odaya eklendi. Anında karşılıklı diyalog için "Anlık Pratik Partneri" sekmesine geçebilirsin.'
          : 'Message posted to room. Switch to "Instant Practice Partner" for immediate conversational replies.'
      );
      return;
    }

    activeRequestRef.current?.abort();
    const controller = new AbortController();
    activeRequestRef.current = controller;

    setSending(true);
    try {
      const historyPayload = messages.slice(-8).map((m) => ({
        sender: m.isSelf ? 'Learner' : peer.displayName,
        text: m.text,
      }));

      const reply = await appServices.tutor.requestPartnerReply(
        {
          targetLang: unit.lang,
          uiLang,
          level: userLevel,
          personaName: peer.displayName,
          personaCity: peer.city,
          unitTitle: unit.title[uiLang],
          missionPrompt: unit.mission.instruction[uiLang],
          targetVocab: unit.vocab.map((v) => v.phrase),
          history: historyPayload,
          userMessage: trimmed,
        },
        controller.signal
      );

      if (controller.signal.aborted) return;

      setMessages((prev) => {
        const updated = prev.map((m) => {
          if (m.id === selfMsg.id && reply.detectedCorrection) {
            return {
              ...m,
              correction: {
                original: reply.detectedCorrection.original,
                corrected: reply.detectedCorrection.corrected,
                explanation: reply.detectedCorrection.explanation,
                authorName: peer.displayName,
                isAi: true,
              },
            };
          }
          return m;
        });

        const partnerReply: ChatMessage = {
          id: `ai-${Date.now()}`,
          roomId: firestoreRoomId,
          senderId: peer.uid,
          senderName: peer.displayName,
          isSelf: false,
          isAiPartner: true,
          text: reply.replyText,
          transliteration: reply.transliterationOrHint,
          missionProgressNote: reply.missionProgressNote,
          createdAt: new Date().toISOString(),
        };

        return [...updated, partnerReply];
      });

      if (reply.detectedCorrection) {
        onCorrectionReceived();
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        uiLang === 'tr'
          ? 'Partner şu an yanıt veremedi; birkaç saniye sonra tekrar deneyebilirsin.'
          : 'Your practice partner could not reply right now; please try again shortly.';
      console.error('[PracticeRoom] Partner reply error:', err);
      setAiError(message);
      toast.error(message);
    } finally {
      if (activeRequestRef.current === controller) {
        activeRequestRef.current = null;
        setSending(false);
        window.requestAnimationFrame(() => inputRef.current?.focus());
      }
    }
  };

  const openCorrectionEditor = (msg: ChatMessage) => {
    setCorrectingMsgId(msg.id);
    setCorrectedInput(msg.correction?.corrected || msg.text);
    setReasonInput(msg.correction?.explanation || '');
    setCorrectionError('');
  };

  const handleSubmitCorrection = async (msg: ChatMessage) => {
    setCorrectionError('');
    if (!correctedInput.trim()) {
      setCorrectionError(
        uiLang === 'tr' ? 'Düzeltilmiş cümle boş olamaz.' : 'Corrected text cannot be empty.'
      );
      return;
    }
    if (reasonInput.trim().length < 3) {
      setCorrectionError(
        uiLang === 'tr' ? 'Kısa bir açıklama ekle.' : 'Please include a brief explanation.'
      );
      return;
    }

    const corr: InlineCorrection = {
      original: msg.text,
      corrected: correctedInput.trim(),
      explanation: reasonInput.trim(),
      authorName: userName,
      authorId: userUid,
      isAi: false,
    };

    if (canUseLiveFirestore) {
      try {
        await appServices.repository.attachMessageCorrection(firestoreRoomId, msg.id, corr);
      } catch {
        toast.error(uiLang === 'tr' ? 'Düzeltme kaydedilemedi.' : 'Failed to save correction.');
        return;
      }
    } else {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, correction: corr } : m))
      );
    }

    onCorrectionGiven();
    setCorrectingMsgId(null);
    toast.success(
      uiLang === 'tr' ? 'Satır içi düzeltme eklendi.' : 'Inline correction added.'
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={copy.backToLobby}
            className="rounded-lg border border-[#E7E5E0] bg-white p-2 text-[#4B5563] hover:text-[#111827] transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <PeerAvatar peer={peer} sizeClass="h-11 w-11" />

          <div className="min-w-0">
            <h1 className="truncate font-serif text-lg sm:text-xl font-semibold text-[#111827]">
              {peer.displayName} · {peer.city}
            </h1>
            <p className="text-xs text-[#4B5563] truncate">
              {LANGUAGE_META[unit.lang].nativeName} ·{' '}
              {uiLang === 'tr' ? `Ünite ${unit.order}` : `Unit ${unit.order}`} ({unit.level})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div
            role="group"
            aria-label={uiLang === 'tr' ? 'Oda modu' : 'Room mode'}
            className="flex items-center gap-1 rounded-lg border border-[#E7E5E0] bg-white p-1"
          >
            <button
              type="button"
              onClick={() => handleSwitchMode('ai')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'ai' ? 'bg-[#0F766E] text-white' : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {copy.modeAi}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('realtime')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'realtime'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {copy.modeRealtime}
            </button>
          </div>

          <select
            aria-label={copy.selectUnit}
            value={unit.id}
            onChange={(e) => {
              const next = langUnits.find((u) => u.id === e.target.value);
              if (next) handleSwitchUnit(next);
            }}
            className="w-full sm:w-auto sm:max-w-[240px] truncate rounded-lg border border-[#E7E5E0] bg-white px-3 py-2 text-xs font-semibold text-[#111827]"
          >
            {langUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {uiLang === 'tr' ? `Ünite ${u.order}` : `Unit ${u.order}`}: {u.title[uiLang]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#D97706]">
              {copy.pinnedMission} · {unit.mission.title[uiLang]}
            </p>
            <p className="mt-0.5 text-xs text-[#4B5563]">{unit.mission.instruction[uiLang]}</p>
          </div>

          <div className="text-xs font-semibold tabular-nums">
            {missionProgress.isComplete ? (
              <span className="inline-flex items-center gap-1 text-[#047857]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {copy.missionComplete}
              </span>
            ) : (
              <span className="text-[#4B5563]">
                {missionProgress.matchedLabels.length} / {missionProgress.totalTargets}{' '}
                {uiLang === 'tr' ? 'kalıp' : 'phrases'} · {missionProgress.messageCount}{' '}
                {uiLang === 'tr' ? 'mesaj' : 'msgs'}
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E7E5E0]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              missionProgress.isComplete ? 'bg-[#047857]' : 'bg-[#0F766E]'
            }`}
            style={{
              width: `${
                missionProgress.totalTargets > 0
                  ? Math.round((missionProgress.matchedLabels.length / missionProgress.totalTargets) * 100)
                  : 0
              }%`,
            }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {unit.mission.targetWords.map((tw) => {
            const done = missionProgress.matchedLabels.includes(tw.label);
            return (
              <button
                key={tw.label}
                type="button"
                onClick={() => {
                  const snippet = tw.label.replace(' …', '').replace(/\s*\(.*?\)\s*/g, '').trim() || tw.label;
                  setDraft((prev) => (prev ? `${prev} ${snippet}` : snippet));
                  inputRef.current?.focus();
                }}
                title={uiLang === 'tr' ? 'Mesaja eklemek için tıkla' : 'Click to insert into draft'}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  done
                    ? 'border-[#047857]/30 bg-[#ECFDF5] text-[#047857]'
                    : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E]'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Plus className="h-3 w-3 shrink-0 text-[#0F766E]" aria-hidden="true" />
                )}
                <span>{tw.label}</span>
              </button>
            );
          })}
        </div>

        {missionProgress.messageCount === 0 && (
          <p className="mt-2.5 text-[11px] text-[#6B7280]">
            {uiLang === 'tr'
              ? 'İpucu: Yukarıdaki hedef kalıplara tıklayarak mesaj kutusuna hızlıca ekleyebilirsin.'
              : 'Tip: Tap any target phrase above to insert it directly into your message draft.'}
          </p>
        )}

        {mode === 'realtime' && (
          <p className="mt-3 border-t border-[#E7E5E0] pt-2.5 text-[11px] text-[#4B5563]">
            {canUseLiveFirestore ? copy.realtimeInfo : copy.demoRealtimeHint}
          </p>
        )}
      </div>

      <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-3.5 sm:p-6">
        <div className="studio-scroll h-[52dvh] min-h-[280px] max-h-[540px] space-y-4 overflow-y-auto pr-1.5 pb-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.isSelf ? 'justify-end' : 'justify-start'}`}
            >
              {!msg.isSelf && (
                <div className="hidden sm:block pt-0.5 shrink-0">
                  <PeerAvatar peer={peer} sizeClass="h-8 w-8" />
                </div>
              )}

              <div
                className={`w-full max-w-xl rounded-2xl border p-3.5 sm:p-4 ${
                  msg.isSelf
                    ? 'rounded-tr-sm border-[#0F766E]/25 bg-[#0F766E]/[0.04]'
                    : 'rounded-tl-sm border-[#E7E5E0] bg-[#FAF9F6]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
                  <span className="font-semibold text-[#111827]">{msg.senderName}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openCorrectionEditor(msg)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4B5563] hover:text-[#0F766E] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <PenLine className="h-3 w-3" aria-hidden="true" />
                      <span>{copy.suggestCorrection}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSavePhrase(
                          msg.correction?.corrected || msg.text,
                          msg.correction?.explanation || msg.transliteration || unit.title[uiLang],
                          unit.lang,
                          unit.id,
                          msg.transliteration
                        )
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4B5563] hover:text-[#0F766E] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <BookmarkPlus className="h-3 w-3" aria-hidden="true" />
                      <span>{copy.savePhrase}</span>
                    </button>
                  </div>
                </div>

                <p className="mt-2 break-words text-sm leading-relaxed text-[#111827]">{msg.text}</p>

                {msg.transliteration && (
                  <p className="mt-1.5 font-mono text-xs text-[#0F766E]">{msg.transliteration}</p>
                )}

                {msg.missionProgressNote && (
                  <p className="mt-2 border-t border-[#E7E5E0] pt-2 text-xs text-[#4B5563]">
                    {msg.missionProgressNote}
                  </p>
                )}

                {msg.correction && (
                  <InlineDiffView
                    original={msg.correction.original}
                    corrected={msg.correction.corrected}
                    explanation={msg.correction.explanation}
                    authorName={msg.correction.authorName}
                    isAi={msg.correction.isAi}
                    uiLang={uiLang}
                    onSaveCorrection={() =>
                      onSavePhrase(
                        msg.correction!.corrected,
                        msg.correction!.explanation,
                        unit.lang,
                        unit.id
                      )
                    }
                  />
                )}

                {correctingMsgId === msg.id && (
                  <div className="mt-3 rounded-xl border border-[#0F766E]/30 bg-white p-3.5 space-y-2.5">
                    <p className="text-xs font-semibold text-[#111827]">{copy.correctionTitle}</p>
                    <label className="block">
                      <span className="text-[11px] font-medium text-[#4B5563]">
                        {copy.correctedTextLabel}
                      </span>
                      <input
                        type="text"
                        value={correctedInput}
                        onChange={(e) => setCorrectedInput(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111827]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-medium text-[#4B5563]">
                        {copy.reasonLabel}
                      </span>
                      <input
                        type="text"
                        value={reasonInput}
                        onChange={(e) => setReasonInput(e.target.value)}
                        placeholder={copy.reasonPlaceholder}
                        className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-xs text-[#111827]"
                      />
                    </label>
                    {correctionError && (
                      <p role="alert" className="text-xs text-[#B91C1C]">
                        {correctionError}
                      </p>
                    )}
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setCorrectingMsgId(null)}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
                      >
                        {copy.cancel}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSubmitCorrection(msg)}
                        className="rounded-lg bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59] cursor-pointer"
                      >
                        {copy.submitCorrection}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block shrink-0">
                <PeerAvatar peer={peer} sizeClass="h-8 w-8" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[#E7E5E0] bg-[#FAF9F6] px-3.5 py-2.5 text-xs font-medium text-[#4B5563]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F766E]" aria-hidden="true" />
                <span>{copy.aiThinking}</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {aiError && (
          <p role="alert" className="mt-3 rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
            {aiError}
          </p>
        )}

        <form
          onSubmit={handleSend}
          className="mt-4 flex items-center gap-2 border-t border-[#E7E5E0] pt-4"
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">{copy.sendPlaceholder}</span>
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={copy.sendPlaceholder}
              disabled={sending}
              className="w-full min-h-[44px] rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0F766E] transition-colors"
            />
          </label>
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 sm:px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.send}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
