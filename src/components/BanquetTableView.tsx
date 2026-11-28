import React from 'react';
import { Bookmark, Check, Eye, Volume2 } from 'lucide-react';
import type { DailyScheduleTimes, HarvestFruit } from '../types/wisdom';
import { TWELVE_FRUITS, getFruitsForWeek } from '../data/twelveFruits';
import { FruitGlyph } from './FruitGlyph';

interface BanquetTableViewProps {
  selectedWeek: 1 | 2 | 3 | 4 | 'all';
  selectedFruitId: number;
  maturedFruits: Record<number, boolean>;
  scheduleTimes: DailyScheduleTimes;
  onSelectWeek: (week: 1 | 2 | 3 | 4 | 'all') => void;
  onSelectFruit: (fruitId: number) => void;
  onToggleFruitMatured: (fruitId: number) => void;
  onSaveFruitToArchive: (fruitId: number) => void;
  onReadAloud: (text: string) => void;
  onInspectIn3D: (fruitId: number) => void;
}

const WEEK_DESCRIPTIONS: Array<{
  week: 1 | 2 | 3 | 4;
  days: string;
  title: string;
}> = [
  { week: 1, days: 'Days 1–7', title: 'Foundation, Stewardship & Vitality' },
  { week: 2, days: 'Days 8–14', title: 'Discernment, Resilience & Creation' },
  { week: 3, days: 'Days 15–21', title: 'Stillness, Relationships & Courage' },
  { week: 4, days: 'Days 22–30', title: 'Generosity, Legacy & Sovereign Wholeness' },
];

export const BanquetTableView: React.FC<BanquetTableViewProps> = ({
  selectedWeek,
  selectedFruitId,
  maturedFruits,
  scheduleTimes,
  onSelectWeek,
  onSelectFruit,
  onToggleFruitMatured,
  onSaveFruitToArchive,
  onReadAloud,
  onInspectIn3D,
}) => {
  const selectedFruit: HarvestFruit =
    TWELVE_FRUITS.find((f) => f.id === selectedFruitId) || TWELVE_FRUITS[0];
  const isSelectedMatured = Boolean(maturedFruits[selectedFruit.id]);
  const maturedTotal = Object.keys(maturedFruits).filter((k) => maturedFruits[Number(k)]).length;

  const currentWeekNum: 1 | 2 | 3 | 4 =
    selectedWeek === 'all' ? selectedFruit.week : selectedWeek;
  const weekFruits = getFruitsForWeek(currentWeekNum);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#D6CEBE] dark:border-[#1E2E54]">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#B45309] dark:text-[#F5C542]">
            4-WEEK HARVEST BANQUET · 12 FRUITS OF THE TREE OF LIFE
          </p>
          <h1 className="text-3xl font-serif font-semibold">
            The Banquet Table: 4-Week Harvest Navigator
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#9FB1CC] max-w-2xl">
            Three fruits ripen each week—aligned with your Morning ({scheduleTimes.morning} Insight), Afternoon ({scheduleTimes.afternoon} Responsibility), and Evening ({scheduleTimes.evening} Maturity) cue cards.
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-[#57534E] dark:text-[#9FB1CC]">
          Harvest Maturity: <strong className="text-[#1C1917] dark:text-[#F5C542]">{maturedTotal} / 12 Fruits</strong>
        </div>
      </div>

      {/* 5-Tab Week Navigator */}
      <div
        role="tablist"
        aria-label="Monthly Harvest Weeks"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        {WEEK_DESCRIPTIONS.map((item) => {
          const active = selectedWeek === item.week;
          return (
            <button
              key={item.week}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectWeek(item.week)}
              className={`p-3.5 text-left border transition-colors ${
                active
                  ? 'bg-white dark:bg-[#162447] border-[#B45309] dark:border-[#F5C542]'
                  : 'bg-[#F5F1EA] dark:bg-[#0F1A36] border-[#D6CEBE] dark:border-[#1E2E54] hover:bg-white dark:hover:bg-[#162447]'
              }`}
            >
              <div className="text-[11px] font-mono text-[#B45309] dark:text-[#F5C542]">
                WEEK {item.week} · {item.days}
              </div>
              <div className="text-sm font-semibold mt-0.5 text-[#1C1917] dark:text-white">
                {item.title}
              </div>
            </button>
          );
        })}

        <button
          type="button"
          role="tab"
          aria-selected={selectedWeek === 'all'}
          onClick={() => onSelectWeek('all')}
          className={`p-3.5 text-left border transition-colors ${
            selectedWeek === 'all'
              ? 'bg-white dark:bg-[#162447] border-[#B45309] dark:border-[#F5C542]'
              : 'bg-[#F5F1EA] dark:bg-[#0F1A36] border-[#D6CEBE] dark:border-[#1E2E54] hover:bg-white dark:hover:bg-[#162447]'
          }`}
        >
          <div className="text-[11px] font-mono text-[#0369A1] dark:text-[#38BDF8]">
            FULL MATRIX
          </div>
          <div className="text-sm font-semibold mt-0.5 text-[#1C1917] dark:text-white">
            All 12 Fruits (4×3 Canopy)
          </div>
        </button>
      </div>

      {/* Either 3-Column Weekly Cards OR Full 4x3 Matrix */}
      {selectedWeek !== 'all' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {weekFruits.map((fruit) => {
            const isSelected = fruit.id === selectedFruitId;
            const isMatured = Boolean(maturedFruits[fruit.id]);
            const timeStr = scheduleTimes[fruit.slot];
            return (
              <div
                key={fruit.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectFruit(fruit.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectFruit(fruit.id);
                  }
                }}
                className={`hc-surface p-6 border text-left cursor-pointer transition-colors flex flex-col justify-between space-y-5 ${
                  fruit.id === 12
                    ? 'bg-[#FEF3C7]/40 dark:bg-[#18223D] border-[#B45309] dark:border-[#F5C542]'
                    : 'bg-white dark:bg-[#101B38] border-[#E5DFD5] dark:border-[#1E2E54]'
                } ${
                  isSelected
                    ? 'ring-2 ring-[#B45309] dark:ring-[#F5C542]'
                    : 'hover:border-[#B45309] dark:hover:border-[#3B5284]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <FruitGlyph
                        fruitId={fruit.id}
                        slot={fruit.slot}
                        size="md"
                        matured={isMatured}
                      />
                      <div>
                        <p className="text-xs font-mono text-[#78716C] dark:text-[#9FB1CC]">
                          {timeStr} · {fruit.slot.toUpperCase()} DROP
                        </p>
                        <p className="text-xs font-medium text-[#B45309] dark:text-[#F5C542]">
                          Area of {fruit.dimension}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-mono text-[#78716C] dark:text-[#9FB1CC]">
                      {isMatured ? '✓ MATURED' : `#${fruit.id} OF 12`}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-2xl font-serif font-semibold">
                      {fruit.name}
                    </h2>
                    <p className="text-xs font-mono text-[#78716C] dark:text-[#9FB1CC] mt-0.5">
                      {fruit.botanicalName}
                    </p>
                    <p className="text-sm text-[#44403C] dark:text-[#E2E8F0] mt-2">
                      {fruit.focus}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E5DFD5] dark:border-[#1E2E54] space-y-1 text-xs text-[#78716C] dark:text-[#9FB1CC]">
                  <div>Scripture: {fruit.scriptureRef}</div>
                  <div>History: {fruit.historicalRef}</div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54]">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#D6CEBE] dark:border-[#1E2E54] bg-[#F5F1EA] dark:bg-[#0B1329] text-xs font-mono">
                <th className="p-4 text-[#78716C] dark:text-[#9FB1CC]">WEEKLY CYCLE</th>
                <th className="p-4 text-[#B45309] dark:text-[#F5C542]">
                  08:00 MORNING DROP · AREA OF INSIGHT
                </th>
                <th className="p-4 text-[#0369A1] dark:text-[#38BDF8]">
                  13:00 AFTERNOON DROP · AREA OF RESPONSIBILITY
                </th>
                <th className="p-4 text-[#15803D] dark:text-[#34D399]">
                  20:00 EVENING DROP · AREA OF MATURITY
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD5] dark:divide-[#1E2E54]">
              {([1, 2, 3, 4] as const).map((wk) => {
                const wkFruits = getFruitsForWeek(wk);
                const daysStr =
                  wk === 1
                    ? 'Days 1–7'
                    : wk === 2
                      ? 'Days 8–14'
                      : wk === 3
                        ? 'Days 15–21'
                        : 'Days 22–30';
                return (
                  <tr key={wk}>
                    <td className="p-4 align-top">
                      <div className="font-serif font-semibold text-lg text-[#1C1917] dark:text-white">
                        Week {wk}
                      </div>
                      <div className="text-xs font-mono text-[#78716C] dark:text-[#9FB1CC]">
                        {daysStr}
                      </div>
                    </td>
                    {(['morning', 'afternoon', 'evening'] as const).map((slot) => {
                      const f =
                        wkFruits.find((item) => item.slot === slot) || wkFruits[0];
                      const active = f.id === selectedFruitId;
                      const mat = Boolean(maturedFruits[f.id]);
                      return (
                        <td key={slot} className="p-3 align-top">
                          <button
                            type="button"
                            onClick={() => onSelectFruit(f.id)}
                            className={`w-full p-3.5 border text-left transition-colors flex items-start gap-3 ${
                              active
                                ? 'bg-[#F5F1EA] dark:bg-[#162447] border-[#B45309] dark:border-[#F5C542]'
                                : 'bg-[#FBF9F5] dark:bg-[#0B1329] border-[#E5DFD5] dark:border-[#1E2E54] hover:border-[#B45309] dark:hover:border-[#3B5284]'
                            }`}
                          >
                            <FruitGlyph
                              fruitId={f.id}
                              slot={f.slot}
                              size="sm"
                              matured={mat}
                            />
                            <div className="min-w-0">
                              <div className="text-[11px] font-mono text-[#78716C] dark:text-[#9FB1CC]">
                                Fruit {f.id}
                                {mat ? ' · Matured ✓' : ''}
                              </div>
                              <div className="font-semibold text-sm text-[#1C1917] dark:text-white">
                                {f.shortName}
                              </div>
                              <div className="text-xs text-[#57534E] dark:text-[#9FB1CC] mt-0.5 line-clamp-2">
                                {f.focus}
                              </div>
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Detailed 4-Pillar Fruit Harvest Dossier */}
      <article
        aria-live="polite"
        className={`hc-surface border p-6 sm:p-8 space-y-6 ${
          selectedFruit.id === 12
            ? 'bg-[#FEF3C7]/35 dark:bg-[#15203B] border-[#B45309] dark:border-[#F5C542]'
            : 'bg-white dark:bg-[#101B38] border-[#E5DFD5] dark:border-[#1E2E54]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E5DFD5] dark:border-[#1E2E54]">
          <div className="flex items-start gap-4">
            <FruitGlyph
              fruitId={selectedFruit.id}
              slot={selectedFruit.slot}
              size="lg"
              matured={isSelectedMatured}
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#B45309] dark:text-[#F5C542]">
                <span>{selectedFruit.slotLabel}</span>
                <span aria-hidden="true">·</span>
                <span>Week {selectedFruit.week} Harvest</span>
                <span aria-hidden="true">·</span>
                <span>{selectedFruit.botanicalName}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-semibold">
                {selectedFruit.name}
              </h2>
              <p className="text-sm text-[#57534E] dark:text-[#9FB1CC]">
                Area of {selectedFruit.dimension}: {selectedFruit.focus} · Archetype:{' '}
                {selectedFruit.archetypeBook}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onInspectIn3D(selectedFruit.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#3B5284] hover:bg-[#F4EFE7] dark:hover:bg-[#162447] whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Inspect on 3D Tree</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onReadAloud(
                  `${selectedFruit.name}. ${selectedFruit.builderQuote}. Scripture from ${selectedFruit.scriptureRef}: ${selectedFruit.scriptureText}. Historical precedent: ${selectedFruit.historicalRef}. ${selectedFruit.historicalNote}. Bear fruit action: ${selectedFruit.bearFruit}`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#3B5284] hover:bg-[#F4EFE7] dark:hover:bg-[#162447] whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Listen</span>
            </button>

            <button
              type="button"
              onClick={() => onSaveFruitToArchive(selectedFruit.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#3B5284] hover:bg-[#F4EFE7] dark:hover:bg-[#162447] whitespace-nowrap"
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save to Ledger</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFruitMatured(selectedFruit.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                isSelectedMatured
                  ? 'bg-[#15803D] text-white dark:bg-[#34D399] dark:text-[#060B19]'
                  : 'bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19]'
              }`}
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isSelectedMatured ? 'Harvest Matured' : 'Mark Fruit Matured'}
              </span>
            </button>
          </div>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 bg-[#FBF9F5] dark:bg-[#050914] border border-[#E5DFD5] dark:border-[#1E2E54] space-y-2">
            <p className="text-xs font-mono text-[#B45309] dark:text-[#F5C542]">
              1. BUILDER / THINKER WITNESS
            </p>
            <p className="text-lg font-serif leading-relaxed text-[#1C1917] dark:text-white">
              “{selectedFruit.builderQuote}”
            </p>
            <p className="text-xs font-mono text-[#78716C] dark:text-[#9FB1CC]">
              — {selectedFruit.builderAuthor}
            </p>
          </div>

          <div className="p-5 bg-[#FBF9F5] dark:bg-[#050914] border border-[#E5DFD5] dark:border-[#1E2E54] space-y-2">
            <p className="text-xs font-mono text-[#0369A1] dark:text-[#38BDF8]">
              2. BIBLICAL SCRIPTURE HEADWATER
            </p>
            <p className="text-lg font-serif leading-relaxed text-[#1C1917] dark:text-white">
              “{selectedFruit.scriptureText}”
            </p>
            <p className="text-xs font-mono text-[#78716C] dark:text-[#9FB1CC]">
              — {selectedFruit.scriptureRef}
            </p>
          </div>

          <div className="p-5 bg-[#FBF9F5] dark:bg-[#050914] border border-[#E5DFD5] dark:border-[#1E2E54] space-y-2">
            <p className="text-xs font-mono text-[#15803D] dark:text-[#34D399]">
              3. HISTORICAL PRECEDENT
            </p>
            <p className="text-sm font-semibold text-[#1C1917] dark:text-white">
              {selectedFruit.historicalRef}
            </p>
            <p className="text-sm leading-relaxed text-[#44403C] dark:text-[#E2E8F0]">
              {selectedFruit.historicalNote}
            </p>
          </div>

          <div className="p-5 bg-[#FBF9F5] dark:bg-[#050914] border border-[#E5DFD5] dark:border-[#1E2E54] space-y-2">
            <p className="text-xs font-mono text-[#B45309] dark:text-[#F5C542]">
              4. UPSTREAM ATTRIBUTION (SOURCE → STREAM → FRUIT)
            </p>
            <div className="space-y-1.5 text-sm text-[#44403C] dark:text-[#E2E8F0]">
              <p>
                <strong className="text-[#1C1917] dark:text-white">Source:</strong>{' '}
                {selectedFruit.id === 12
                  ? 'God, the Sovereign Throne & Edenic Headwater (Rev 22:1–2; Gen 2:10)'
                  : `Creator-Ordered Truth (${selectedFruit.scriptureRef})`}
              </p>
              <p>
                <strong className="text-[#1C1917] dark:text-white">Stream:</strong>{' '}
                {selectedFruit.archetypeBook} &amp; {selectedFruit.historicalRef}
              </p>
              <p>
                <strong className="text-[#1C1917] dark:text-white">Fruit:</strong>{' '}
                Cultivating {selectedFruit.shortName} in your daily walk ({selectedFruit.dimension}).
              </p>
            </div>
          </div>
        </div>

        {/* Bear Fruit Callout */}
        <div className="p-5 bg-[#F5F1EA] dark:bg-[#2A2310]/80 border border-[#D6CEBE] dark:border-[#F5C542]/50 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs font-mono text-[#B45309] dark:text-[#F5C542]">
              BEAR FRUIT — PRACTICAL DAILY ACTION
            </p>
            <p className="text-sm sm:text-base font-medium text-[#1C1917] dark:text-white">
              {selectedFruit.bearFruit}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleFruitMatured(selectedFruit.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isSelectedMatured
                ? 'bg-[#15803D] text-white dark:bg-[#34D399] dark:text-[#060B19]'
                : 'bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19]'
            }`}
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSelectedMatured ? 'Completed' : 'Complete Action'}</span>
          </button>
        </div>
      </article>
    </div>
  );
};
