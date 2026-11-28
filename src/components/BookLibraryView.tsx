import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Plus, RefreshCw, Search, X } from 'lucide-react';
import type {
  ActiveTrioSlots,
  DailySlot,
  TrioHarvestState,
  WisdomDeck,
} from '../types/wisdom';
import { DistillerStudioView } from './DistillerStudioView';

interface BookLibraryViewProps {
  decks: WisdomDeck[];
  activeDeckId: string;
  trioState: TrioHarvestState;
  isOnline: boolean;
  isDistilling: boolean;
  distillError: string | null;
  onUpdateTrioSlots: (patch: Partial<ActiveTrioSlots>) => void;
  onAutoRotateTrio: () => void;
  onSelectBookAndRead: (deckId: string, slot?: DailySlot) => void;
  onDistillSubmit: (payload: {
    title: string;
    author: string;
    category: string;
    sourceType: 'MASTER_VAULT' | 'USER_UPLOADED_BOOK';
    sourceText: string;
  }) => Promise<WisdomDeck | null>;
}

type FilterMode = 'ALL' | 'MORNING' | 'AFTERNOON' | 'EVENING' | 'CUSTOM';

export const BookLibraryView: React.FC<BookLibraryViewProps> = ({
  decks,
  trioState,
  isOnline,
  isDistilling,
  distillError,
  onUpdateTrioSlots,
  onAutoRotateTrio,
  onSelectBookAndRead,
  onDistillSubmit,
}) => {
  const [filterMode, setFilterMode] = useState<FilterMode>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCustomDistiller, setShowCustomDistiller] = useState(false);
  const [brokenCovers, setBrokenCovers] = useState<Record<string, boolean>>({});

  const morningBook = useMemo(
    () => decks.find((d) => d.id === trioState.activeTrio.morning) || decks[0],
    [decks, trioState.activeTrio.morning]
  );
  const afternoonBook = useMemo(
    () => decks.find((d) => d.id === trioState.activeTrio.afternoon) || decks[1] || decks[0],
    [decks, trioState.activeTrio.afternoon]
  );
  const eveningBook = useMemo(
    () => decks.find((d) => d.id === trioState.activeTrio.evening) || decks[2] || decks[0],
    [decks, trioState.activeTrio.evening]
  );

  const visibleDecks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return decks.filter((d) => {
      if (filterMode === 'MORNING' && d.track !== 'MORNING') return false;
      if (filterMode === 'AFTERNOON' && d.track !== 'AFTERNOON') return false;
      if (filterMode === 'EVENING' && d.track !== 'EVENING') return false;
      if (filterMode === 'CUSTOM' && d.source_type !== 'USER_UPLOADED_BOOK') return false;

      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.author.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        (d.description || '').toLowerCase().includes(q)
      );
    });
  }, [decks, filterMode, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E5DFD5] dark:border-[#1E2E54]">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#9A3412] dark:text-[#F5C542] font-medium">
            {decks.length}-BOOK MASTER VAULT · 3-BOOK MONTHLY ROTATION
          </p>
          <h1 className="text-3xl font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
            Curated Book Library &amp; 3-Slot Daily Drop Engine
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#98A8C8] max-w-3xl">
            Assign any volume in our library—including <em>You Are Not So Smart</em> by David
            McRaney—to your Morning (Area of Insight), Afternoon (Area of Responsibility), or
            Evening (Area of Maturity) Tree of Life drop slot, or distill your own book.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onAutoRotateTrio}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] text-[#1C1917] dark:text-[#F4F7FB] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A] whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#9A3412] dark:text-[#F5C542]" aria-hidden="true" />
            <span>Auto-Rotate Next 3 Books</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCustomDistiller((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            {showCustomDistiller ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Book Vault</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Plant Custom Book (My Vault)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Active 3-Book Monthly Trio Banner */}
      <section
        aria-label="Active 3-Book Monthly Trio"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="hc-surface bg-white dark:bg-[#101B38] border border-[#9A3412]/50 dark:border-[#F5C542]/50 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-[#9A3412] dark:text-[#F5C542]">
              SLOT 1 · {trioState.scheduleTimes.morning} MORNING DROP
            </span>
            <span className="text-[#78716C] dark:text-[#98A8C8]">Area of Insight</span>
          </div>
          <h2 className="text-lg font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB] truncate">
            {morningBook?.title}
          </h2>
          <p className="text-xs text-[#78716C] dark:text-[#98A8C8]">
            by {morningBook?.author} · {morningBook?.category}
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-[#101B38] border border-[#0369A1]/50 dark:border-[#38BDF8]/50 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-[#0369A1] dark:text-[#38BDF8]">
              SLOT 2 · {trioState.scheduleTimes.afternoon} AFTERNOON DROP
            </span>
            <span className="text-[#78716C] dark:text-[#98A8C8]">Area of Responsibility</span>
          </div>
          <h2 className="text-lg font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB] truncate">
            {afternoonBook?.title}
          </h2>
          <p className="text-xs text-[#78716C] dark:text-[#98A8C8]">
            by {afternoonBook?.author} · {afternoonBook?.category}
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-[#101B38] border border-[#15803D]/50 dark:border-[#34D399]/50 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-[#15803D] dark:text-[#34D399]">
              SLOT 3 · {trioState.scheduleTimes.evening} EVENING DROP
            </span>
            <span className="text-[#78716C] dark:text-[#98A8C8]">Area of Maturity</span>
          </div>
          <h2 className="text-lg font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB] truncate">
            {eveningBook?.title}
          </h2>
          <p className="text-xs text-[#78716C] dark:text-[#98A8C8]">
            by {eveningBook?.author} · {eveningBook?.category}
          </p>
        </div>
      </section>

      {/* Optional Custom Book Distiller Studio */}
      {showCustomDistiller && (
        <DistillerStudioView
          isOnline={isOnline}
          isDistilling={isDistilling}
          distillError={distillError}
          onDistillSubmit={async (payload) => {
            const created = await onDistillSubmit(payload);
            if (created) setShowCustomDistiller(false);
            return created;
          }}
        />
      )}

      {/* Track Filters + Live Search Bar */}
      {!showCustomDistiller && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'ALL', label: `All Books (${decks.length})` },
                  { id: 'MORNING', label: '08:00 Morning · Area of Insight' },
                  { id: 'AFTERNOON', label: '13:00 Afternoon · Area of Responsibility' },
                  { id: 'EVENING', label: '20:00 Evening · Area of Maturity' },
                  { id: 'CUSTOM', label: 'My Custom Vault' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
                    filterMode === tab.id
                      ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917] dark:bg-[#F5C542] dark:text-[#060B19] dark:border-[#F5C542] font-semibold'
                      : 'bg-white dark:bg-[#101B38] text-[#57534E] dark:text-[#98A8C8] border-[#E5DFD5] dark:border-[#1E2E54] hover:text-[#1C1917] dark:hover:text-[#F4F7FB]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[240px] flex-1 max-w-sm">
              <Search
                className="w-3.5 h-3.5 text-[#78716C] dark:text-[#98A8C8] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author (e.g. You Are Not So Smart)..."
                aria-label="Search books in vault"
                className="w-full bg-white dark:bg-[#101B38] border border-[#D6CEBE] dark:border-[#1E2E54] pl-8 pr-3 py-2 text-xs text-[#1C1917] dark:text-[#F4F7FB]"
              />
            </div>
          </div>

          {/* 3-Column Book Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleDecks.map((deck) => {
              const isMorning = trioState.activeTrio.morning === deck.id;
              const isAfternoon = trioState.activeTrio.afternoon === deck.id;
              const isEvening = trioState.activeTrio.evening === deck.id;
              const isInActiveTrio = isMorning || isAfternoon || isEvening;

              const trackLabel =
                deck.track === 'MORNING'
                  ? 'Morning · Area of Insight'
                  : deck.track === 'AFTERNOON'
                    ? 'Afternoon · Area of Responsibility'
                    : deck.track === 'EVENING'
                      ? 'Evening · Area of Maturity'
                      : 'Custom Vault';

              return (
                <article
                  key={deck.id}
                  className={`hc-surface bg-white dark:bg-[#101B38] border transition-colors flex flex-col justify-between ${
                    isInActiveTrio
                      ? 'border-[#9A3412] dark:border-[#F5C542]'
                      : 'border-[#E5DFD5] dark:border-[#1E2E54]'
                  }`}
                >
                  <div className="p-6 space-y-5">
                    <div className="flex gap-5 items-start">
                      <div className="w-24 shrink-0 aspect-[3/4] bg-[#EBE6DF] dark:bg-[#0A1128] border border-[#E5DFD5] dark:border-[#1E2E54] overflow-hidden">
                        {deck.coverImage && !brokenCovers[deck.id] ? (
                          <img
                            src={deck.coverImage}
                            alt={`${deck.title} cover artwork`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenCovers((prev) => ({ ...prev, [deck.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-gradient-to-b from-[#EBE6DF] to-[#D6CEBE] dark:from-[#17254A] dark:to-[#0A1128]">
                            <BookOpen className="w-5 h-5 text-[#78350F] dark:text-[#F5C542]" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <p className="text-[11px] font-mono text-[#9A3412] dark:text-[#F5C542]">
                          {trackLabel}
                        </p>
                        <h2 className="text-xl font-serif font-semibold leading-snug text-[#1C1917] dark:text-[#F4F7FB]">
                          {deck.title}
                        </h2>
                        <p className="text-xs text-[#78716C] dark:text-[#98A8C8]">
                          by {deck.author}
                        </p>
                        <p className="text-[11px] text-[#78716C] dark:text-[#98A8C8]">
                          {deck.category} · 30 Daily Keys
                        </p>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#D5DFEE]">
                      {deck.description ||
                        `30 sequential daily Wisdom Keys distilled from ${deck.title} across Foundation, Mechanics, and Fruit.`}
                    </p>
                  </div>

                  <div className="px-6 py-4 border-t border-[#E5DFD5] dark:border-[#1E2E54] bg-[#FBF9F5]/60 dark:bg-[#0A1128]/60 space-y-3">
                    {/* Direct Slot Assignment Buttons */}
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateTrioSlots({ morning: deck.id })}
                        className={`px-2 py-1.5 text-[11px] font-mono border transition-colors ${
                          isMorning
                            ? 'bg-[#9A3412] text-white border-[#9A3412] dark:bg-[#F5C542] dark:text-[#060B19] dark:border-[#F5C542] font-semibold'
                            : 'border-[#D6CEBE] dark:border-[#1E2E54] text-[#57534E] dark:text-[#98A8C8] hover:border-[#9A3412]'
                        }`}
                      >
                        {isMorning ? '✓ Morning' : 'Set Morning'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdateTrioSlots({ afternoon: deck.id })}
                        className={`px-2 py-1.5 text-[11px] font-mono border transition-colors ${
                          isAfternoon
                            ? 'bg-[#0369A1] text-white border-[#0369A1] dark:bg-[#38BDF8] dark:text-[#060B19] dark:border-[#38BDF8] font-semibold'
                            : 'border-[#D6CEBE] dark:border-[#1E2E54] text-[#57534E] dark:text-[#98A8C8] hover:border-[#0369A1]'
                        }`}
                      >
                        {isAfternoon ? '✓ Afternoon' : 'Set Afternoon'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdateTrioSlots({ evening: deck.id })}
                        className={`px-2 py-1.5 text-[11px] font-mono border transition-colors ${
                          isEvening
                            ? 'bg-[#15803D] text-white border-[#15803D] dark:bg-[#34D399] dark:text-[#060B19] dark:border-[#34D399] font-semibold'
                            : 'border-[#D6CEBE] dark:border-[#1E2E54] text-[#57534E] dark:text-[#98A8C8] hover:border-[#15803D]'
                        }`}
                      >
                        {isEvening ? '✓ Evening' : 'Set Evening'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-mono tabular-nums text-[#78716C] dark:text-[#98A8C8]">
                        {deck.completedDays.length}/30 days applied
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          onSelectBookAndRead(
                            deck.id,
                            deck.track === 'AFTERNOON'
                              ? 'afternoon'
                              : deck.track === 'EVENING'
                                ? 'evening'
                                : 'morning'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90 whitespace-nowrap shrink-0"
                      >
                        <span>Open in Today’s Drops</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
