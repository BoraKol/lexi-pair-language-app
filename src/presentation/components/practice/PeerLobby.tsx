import { useMemo, useState } from 'react';
import { ArrowRight, MessageSquareText, Sparkles, Users } from 'lucide-react';
import type { LangCode, LearningGoal, PeerProfile, UiLang, Unit } from '../../../domain/types/language';
import { getUnitsByLang } from '../../../infrastructure/data/curriculum';
import { AI_PARTNERS_BY_LANG } from '../../../infrastructure/data/demoCommunityData';
import { GOAL_LABELS, LANGUAGE_META, UI_COPY, getLangDisplayName } from '../../i18n/uiCopy';
import { PeerAvatar } from '../common/PeerAvatar';

interface PeerLobbyProps {
  uiLang: UiLang;
  nativeLang: LangCode;
  targetLang: LangCode;
  userGoal: LearningGoal;
  peers: PeerProfile[];
  defaultUnitId?: string;
  onStartRoom: (peer: PeerProfile, unit: Unit, mode: 'ai' | 'realtime') => void;
}

type LobbyFilter = 'all' | 'complementary' | 'same-goal';

export function PeerLobby({
  uiLang,
  nativeLang,
  targetLang,
  userGoal,
  peers,
  defaultUnitId,
  onStartRoom,
}: PeerLobbyProps) {
  const copy = UI_COPY[uiLang].practice;
  const units = useMemo(() => getUnitsByLang(targetLang), [targetLang]);
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    defaultUnitId && units.some((u) => u.id === defaultUnitId) ? defaultUnitId : units[0].id
  );
  const [filter, setFilter] = useState<LobbyFilter>('all');

  const activeUnit = units.find((u) => u.id === selectedUnitId) ?? units[0];
  const featuredAiPartner = AI_PARTNERS_BY_LANG[targetLang];

  const filteredPeers = useMemo(() => {
    const nonAiPeers = peers.filter((p) => !p.isAiPersona);
    const otherAiPartners = Object.values(AI_PARTNERS_BY_LANG).filter(
      (p) => p.nativeLang !== targetLang
    );
    const combined = [...nonAiPeers, ...otherAiPartners];

    return combined.filter((peer) => {
      if (filter === 'complementary') {
        return peer.nativeLang === targetLang || peer.targetLang === nativeLang;
      }
      if (filter === 'same-goal') {
        return peer.goal === userGoal || peer.targetLang === targetLang;
      }
      return true;
    });
  }, [filter, nativeLang, peers, targetLang, userGoal]);

  return (
    <section aria-labelledby="peer-lobby-heading" className="space-y-8">
      <div className="flex flex-col gap-5 border-b border-[#E7E5E0] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#0F766E]">
            {getLangDisplayName(targetLang, uiLang)} · {GOAL_LABELS[userGoal][uiLang]}
          </p>
          <h1 id="peer-lobby-heading" className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#111827]">
            {copy.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">{copy.subtitle}</p>
        </div>

        <label className="block w-full md:w-72">
          <span className="text-xs font-semibold text-[#4B5563]">{copy.selectUnit}</span>
          <select
            value={activeUnit.id}
            onChange={(e) => setSelectedUnitId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#E7E5E0] bg-white px-3 py-2.5 text-sm font-medium text-[#111827]"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {uiLang === 'tr' ? `Ünite ${u.order}` : `Unit ${u.order}`} ({u.level}) — {u.title[uiLang]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="studio-card rounded-2xl border border-[#0F766E]/30 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <PeerAvatar peer={featuredAiPartner} sizeClass="h-14 w-14 sm:h-16 sm:w-16" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{copy.aiInstantBadge}</span>
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#047857]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" aria-hidden="true" />
                  <span>{uiLang === 'tr' ? 'Anında Yanıt' : 'Instant Reply'}</span>
                </span>
              </div>
              <h2 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#111827]">
                {featuredAiPartner.displayName} · {featuredAiPartner.city}
              </h2>
              <p className="mt-1 max-w-xl text-sm text-[#4B5563]">
                {featuredAiPartner.bio[uiLang]}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-[#4B5563]">
                <span className="font-semibold text-[#D97706]">{copy.pinnedMission}:</span>
                <span className="font-medium text-[#111827]">{activeUnit.mission.title[uiLang]}</span>
                {activeUnit.mission.targetWords.map((w) => (
                  <span
                    key={w.label}
                    className="rounded-md border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] text-[#0F766E]"
                  >
                    {w.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartRoom(featuredAiPartner, activeUnit, 'ai')}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{copy.openAiRoom}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
          <Users className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          <h2>{uiLang === 'tr' ? 'Hedef Odaklı Partnerler' : 'Goal-Aligned Peers'}</h2>
          <span className="text-xs font-normal text-[#4B5563] tabular-nums">
            ({filteredPeers.length})
          </span>
        </div>

        <div
          role="group"
          aria-label={uiLang === 'tr' ? 'Partner filtresi' : 'Partner filter'}
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E7E5E0] bg-white p-1"
        >
          {(
            [
              { id: 'all', label: copy.filterAll },
              { id: 'complementary', label: copy.filterComplementary },
              { id: 'same-goal', label: copy.filterSameGoal },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredPeers.length === 0 ? (
        <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-8 text-center">
          <p className="text-sm font-medium text-[#4B5563]">
            {uiLang === 'tr'
              ? 'Bu filtreyle eşleşen partner bulunamadı.'
              : 'No peers matched this filter.'}
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-3 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#0F766E] hover:border-[#0F766E] transition-colors cursor-pointer"
          >
            {copy.filterAll}
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredPeers.map((peer) => {
          const peerLangUnits = getUnitsByLang(peer.isAiPersona ? peer.nativeLang : targetLang);
          const roomUnit =
            peerLangUnits.find((u) => u.id === activeUnit.id) ?? peerLangUnits[0];
          const isComplementary =
            peer.nativeLang === targetLang && peer.targetLang === nativeLang;

          return (
            <article
              key={peer.uid}
              className="studio-card flex flex-col justify-between rounded-2xl border border-[#E7E5E0] bg-white p-5 transition-colors hover:border-[#0F766E]/40"
            >
              <div>
                <div className="flex items-start gap-3.5">
                  <PeerAvatar peer={peer} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-[#111827] truncate">
                        {peer.displayName}{' '}
                        <span className="font-normal text-xs text-[#4B5563]">· {peer.city}</span>
                      </h3>
                      <span className="text-xs font-medium text-[#0F766E]">
                        {peer.isAiPersona
                          ? uiLang === 'tr'
                            ? 'Anlık Partner'
                            : 'Instant Partner'
                          : isComplementary
                            ? uiLang === 'tr'
                              ? 'Tam Eşleşme'
                              : 'Ideal Pair'
                            : peer.level}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#4B5563]">
                      {uiLang === 'tr' ? 'Ana Dili' : 'Native'}:{' '}
                      <strong className="font-semibold text-[#111827]">
                        {LANGUAGE_META[peer.nativeLang].nativeName}
                      </strong>
                      <span aria-hidden="true"> · </span>
                      {uiLang === 'tr' ? 'Öğreniyor' : 'Learning'}:{' '}
                      <strong className="font-semibold text-[#111827]">
                        {LANGUAGE_META[peer.targetLang].nativeName}
                      </strong>
                      <span aria-hidden="true"> · </span>
                      {GOAL_LABELS[peer.goal][uiLang]}
                    </p>
                  </div>
                </div>

                <p className="mt-3.5 text-sm leading-relaxed text-[#4B5563]">
                  {peer.bio[uiLang]}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E5E0] pt-4">
                <span className="text-xs text-[#4B5563]">
                  {peer.onlineLabel?.[uiLang] ?? copy.realtimeBadge}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    onStartRoom(peer, roomUnit, peer.isAiPersona ? 'ai' : 'realtime')
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{peer.isAiPersona ? copy.openAiRoom : copy.openPeerRoom}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
      )}
    </section>
  );
}
