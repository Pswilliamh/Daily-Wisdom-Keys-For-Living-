import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  Loader2,
  MessageCircle,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ActiveTab,
  ActiveTrioSlots,
  ArchiveEntry,
  DailySlot,
  DateFormatMode,
  HarvestFruit,
  TranslatedKeyContent,
  TranslationLanguage,
  TrioHarvestState,
  WisdomDeck,
  WisdomKeyItem,
} from '../types/wisdom';
import { getFruitForDayAndSlot, getFruitsForWeek, getWeekFromDay } from '../data/twelveFruits';
import { formatLocalizedDate } from '../lib/dateLocale';
import { buildWhatsAppUrl } from '../lib/notifications';
import { FruitGlyph } from './FruitGlyph';

interface DailyReaderViewProps {
  decks: WisdomDeck[];
  activeDeck: WisdomDeck;
  activeDay: number;
  trioState: TrioHarvestState;
  dateFormat: DateFormatMode;
  timeZone: string;
  now: Date;
  archiveEntries: ArchiveEntry[];
  isSpeaking: boolean;
  isOnline: boolean;
  whatsappNumber: string;
  onSelectDeck: (deckId: string) => void;
  onSelectDay: (day: number) => void;
  onUpdateTrioSlots: (patch: Partial<ActiveTrioSlots>) => void;
  onToggleDropComplete: (day: number, slot: DailySlot, deckId: string) => void;
  onSaveStewardshipNote: (day: number, note: string) => void;
  onToggleComplete: (deckId: string, day: number) => void;
  onArchiveKey: (
    deck: WisdomDeck,
    keyItem: WisdomKeyItem,
    reflectionNote: string,
    tags: string[]
  ) => void;
  onReadAloud: (text: string, langCode: string) => void;
  onStopSpeaking: () => void;
  onSendTestNotification: () => Promise<void>;
  onNavigate: (tab: ActiveTab) => void;
}

const TRANSLATE_LANGUAGES: Array<{
  code: TranslationLanguage;
  label: string;
  speechLang: string;
}> = [
  { code: 'en', label: 'English (Original)', speechLang: 'en-US' },
  { code: 'es', label: 'Spanish (Español)', speechLang: 'es-ES' },
  { code: 'ja', label: 'Japanese (日本語)', speechLang: 'ja-JP' },
  { code: 'fr', label: 'French (Français)', speechLang: 'fr-FR' },
  { code: 'ko', label: 'Korean (한국어)', speechLang: 'ko-KR' },
  { code: 'pt', label: 'Portuguese (Português)', speechLang: 'pt-BR' },
  { code: 'zh', label: 'Chinese (中文)', speechLang: 'zh-CN' },
  { code: 'tl', label: 'Tagalog (Filipino)', speechLang: 'tl-PH' },
  { code: 'de', label: 'German (Deutsch)', speechLang: 'de-DE' },
];

interface CueDropCardConfig {
  slot: DailySlot;
  timeLabel: string;
  dropTitle: string;
  areaBadge: string;
  areaSubtitle: string;
  accentText: string;
  deck: WisdomDeck;
  keyItem: WisdomKeyItem;
  fruit: HarvestFruit;
}

export const DailyReaderView: React.FC<DailyReaderViewProps> = ({
  decks,
  activeDay,
  trioState,
  dateFormat,
  timeZone,
  now,
  archiveEntries,
  isSpeaking,
  isOnline,
  whatsappNumber,
  onSelectDay,
  onUpdateTrioSlots,
  onToggleDropComplete,
  onSaveStewardshipNote,
  onArchiveKey,
  onReadAloud,
  onStopSpeaking,
  onNavigate,
}) => {
  const [translateLang, setTranslateLang] = useState<TranslationLanguage>('en');
  const [translationCache, setTranslationCache] = useState<
    Record<string, TranslatedKeyContent>
  >({});
  const [translatingSlot, setTranslatingSlot] = useState<DailySlot | null>(null);
  const [translateError, setTranslateError] = useState<string | null>(null);

  const [expandedDeepenSlot, setExpandedDeepenSlot] = useState<DailySlot | null>(null);
  const [reflectingSlot, setReflectingSlot] = useState<DailySlot | null>(null);
  const [reflectionDraft, setReflectionDraft] = useState('');
  const [tagsDraft, setTagsDraft] = useState('');

  const [stewardshipDraft, setStewardshipDraft] = useState<string>(
    () => trioState.dailyReflections[activeDay] || ''
  );

  useEffect(() => {
    setStewardshipDraft(trioState.dailyReflections[activeDay] || '');
  }, [activeDay, trioState.dailyReflections]);

  const currentWeek = getWeekFromDay(activeDay);
  const weekFruits = useMemo(() => getFruitsForWeek(currentWeek), [currentWeek]);

  const morningDeck = useMemo(
    () => decks.find((d) => d.id === trioState.activeTrio.morning) || decks[0],
    [decks, trioState.activeTrio.morning]
  );
  const afternoonDeck = useMemo(
    () => decks.find((d) => d.id === trioState.activeTrio.afternoon) || decks[1] || decks[0],
    [decks, trioState.activeTrio.afternoon]
  );
  const eveningDeck = useMemo(
    () => decks.find((d) => d.id === trioState.activeTrio.evening) || decks[2] || decks[0],
    [decks, trioState.activeTrio.evening]
  );

  const morningKey = useMemo(
    () => morningDeck.keys.find((k) => k.day === activeDay) || morningDeck.keys[0],
    [morningDeck, activeDay]
  );
  const afternoonKey = useMemo(
    () => afternoonDeck.keys.find((k) => k.day === activeDay) || afternoonDeck.keys[0],
    [afternoonDeck, activeDay]
  );
  const eveningKey = useMemo(
    () => eveningDeck.keys.find((k) => k.day === activeDay) || eveningDeck.keys[0],
    [eveningDeck, activeDay]
  );

  const dropCards: CueDropCardConfig[] = useMemo(
    () => [
      {
        slot: 'morning',
        timeLabel: trioState.scheduleTimes.morning,
        dropTitle: 'Morning Drop · Mindset & First Principles',
        areaBadge: 'Area of Insight We Are Gaining',
        areaSubtitle: 'Uncovering cognitive blind spots, mental models, and clear perception',
        accentText: 'text-[#9A3412] dark:text-[#F5C542]',
        deck: morningDeck,
        keyItem: morningKey,
        fruit: getFruitForDayAndSlot(activeDay, 'morning'),
      },
      {
        slot: 'afternoon',
        timeLabel: trioState.scheduleTimes.afternoon,
        dropTitle: 'Afternoon Drop · Systems & Execution',
        areaBadge: 'Area of Responsibility We Are Developing',
        areaSubtitle: 'Building trustworthy systems, disciplined stewardship, and high-leverage execution',
        accentText: 'text-[#0369A1] dark:text-[#38BDF8]',
        deck: afternoonDeck,
        keyItem: afternoonKey,
        fruit: getFruitForDayAndSlot(activeDay, 'afternoon'),
      },
      {
        slot: 'evening',
        timeLabel: trioState.scheduleTimes.evening,
        dropTitle: 'Evening Drop · Wisdom & Synthesis',
        areaBadge: 'Area of Maturity We Are Working On',
        areaSubtitle: 'Deepening character, inner stillness, courageous love, and pure conduit alignment',
        accentText: 'text-[#15803D] dark:text-[#34D399]',
        deck: eveningDeck,
        keyItem: eveningKey,
        fruit: getFruitForDayAndSlot(activeDay, 'evening'),
      },
    ],
    [
      activeDay,
      afternoonDeck,
      afternoonKey,
      eveningDeck,
      eveningKey,
      morningDeck,
      morningKey,
      trioState.scheduleTimes.afternoon,
      trioState.scheduleTimes.evening,
      trioState.scheduleTimes.morning,
    ]
  );

  // Translate all 3 active cue cards when user selects a non-English language
  useEffect(() => {
    if (translateLang === 'en') {
      setTranslateError(null);
      return;
    }

    let cancelled = false;
    const langMeta = TRANSLATE_LANGUAGES.find((l) => l.code === translateLang);

    async function translateAllThree() {
      for (const card of dropCards) {
        const cKey = `${card.deck.id}:${activeDay}:${translateLang}`;
        if (translationCache[cKey]) continue;

        if (translateLang === 'ja' && card.keyItem.insight_ja) {
          setTranslationCache((prev) => ({
            ...prev,
            [cKey]: {
              title: card.keyItem.key_title_ja,
              insight: card.keyItem.insight_ja,
              actionPrompt: card.keyItem.action_prompt_ja,
              topic: card.keyItem.topic_ja,
            },
          }));
          continue;
        }

        if (!isOnline) {
          setTranslateError(
            'Live translation requires an internet connection. Offline English and Japanese remain available.'
          );
          return;
        }

        setTranslatingSlot(card.slot);
        try {
          const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              targetLanguage: langMeta?.label || translateLang,
              title: card.keyItem.key_title_en,
              insight: card.keyItem.insight_en,
              actionPrompt: card.keyItem.action_prompt_en,
              topic: card.keyItem.topic_en,
            }),
          });
          const data = (await res.json()) as Partial<TranslatedKeyContent> & {
            error?: string;
          };
          if (!res.ok || !data.insight) {
            throw new Error(data.error || 'Could not translate cue card.');
          }
          if (!cancelled) {
            setTranslationCache((prev) => ({
              ...prev,
              [cKey]: {
                title: data.title || card.keyItem.key_title_en,
                insight: data.insight || card.keyItem.insight_en,
                actionPrompt: data.actionPrompt || card.keyItem.action_prompt_en,
                topic: data.topic || card.keyItem.topic_en,
              },
            }));
          }
        } catch (err) {
          if (!cancelled) {
            setTranslateError(
              err instanceof Error ? err.message : 'Translation failed.'
            );
          }
        } finally {
          if (!cancelled) setTranslatingSlot(null);
        }
      }
    }

    void translateAllThree();
    return () => {
      cancelled = true;
    };
  }, [activeDay, dropCards, isOnline, translateLang, translationCache]);

  const completedTodayCount = useMemo(() => {
    return (['morning', 'afternoon', 'evening'] as const).filter(
      (slot) => trioState.appliedDrops[`${activeDay}_${slot}`]
    ).length;
  }, [activeDay, trioState.appliedDrops]);

  const activeLangMeta =
    TRANSLATE_LANGUAGES.find((l) => l.code === translateLang) || TRANSLATE_LANGUAGES[0];

  const handleOpenReflectionForSlot = (card: CueDropCardConfig) => {
    if (reflectingSlot === card.slot) {
      setReflectingSlot(null);
      return;
    }
    const existing = archiveEntries.find(
      (e) => e.deckId === card.deck.id && e.day === card.keyItem.day
    );
    setReflectionDraft(existing?.reflectionNote || '');
    setTagsDraft(
      existing?.tags?.join(', ') ||
        `${card.fruit.shortName}, ${card.fruit.dimension}, ${card.keyItem.topic_en}`
    );
    setReflectingSlot(card.slot);
  };

  const handleSaveSlotReflection = (e: React.FormEvent, card: CueDropCardConfig) => {
    e.preventDefault();
    const parsedTags = tagsDraft
      .split(/[,、]/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);
    onArchiveKey(card.deck, card.keyItem, reflectionDraft.trim(), parsedTags);
    setReflectingSlot(null);
  };

  return (
    <div className="space-y-8">
      {/* Top 30-Day Immersion Header & Week Harvest Bar */}
      <section className="hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#78716C] dark:text-[#98A8C8]">
              <span className="font-mono font-medium text-[#9A3412] dark:text-[#F5C542]">
                DAY {String(activeDay).padStart(2, '0')} OF 30
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">WEEK {currentWeek} OF 4 HARVEST</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatLocalizedDate(now, dateFormat, timeZone)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#15803D] dark:text-[#34D399]">
                {completedTodayCount} / 3 CUE CARDS APPLIED TODAY
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
              Today’s 3 Tree of Life Fruit Cue Cards
            </h1>
          </div>

          {/* Day Navigation + On-Demand Translate */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#78716C] dark:text-[#98A8C8]" aria-hidden="true" />
              <select
                aria-label="Translate today's 3 cue cards"
                value={translateLang}
                onChange={(e) => setTranslateLang(e.target.value as TranslationLanguage)}
                className="bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#D6CEBE] dark:border-[#1E2E54] px-2.5 py-1.5 text-xs text-[#1C1917] dark:text-[#F4F7FB]"
              >
                {TRANSLATE_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    Translate: {lang.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={activeDay <= 1}
              onClick={() => onSelectDay(Math.max(1, activeDay - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] disabled:opacity-40 hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Prev Day</span>
            </button>
            <button
              type="button"
              disabled={activeDay >= 30}
              onClick={() => onSelectDay(Math.min(30, activeDay + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] disabled:opacity-40 hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
            >
              <span>Next Day</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 30-Day Interactive Scrubber Strip */}
        <div className="space-y-2 pt-2 border-t border-[#E5DFD5] dark:border-[#1E2E54]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#98A8C8]">
            <span>
              Week {currentWeek} Fruits Ripening Now:{' '}
              {weekFruits.map((f, i) => (
                <React.Fragment key={f.id}>
                  {i > 0 && ' · '}
                  <strong className="text-[#1C1917] dark:text-[#F4F7FB]">
                    Fruit {f.id}: {f.shortName} ({f.dimension})
                  </strong>
                </React.Fragment>
              ))}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('banquet')}
              className="text-[#9A3412] dark:text-[#F5C542] hover:underline font-medium"
            >
              Inspect Week {currentWeek} Banquet Table →
            </button>
          </div>

          <div className="grid grid-cols-10 sm:grid-cols-15 lg:grid-cols-30 gap-1">
            {Array.from({ length: 30 }, (_, idx) => idx + 1).map((dayNum) => {
              const isCurrent = dayNum === activeDay;
              const dropsDone = (['morning', 'afternoon', 'evening'] as const).filter(
                (s) => trioState.appliedDrops[`${dayNum}_${s}`]
              ).length;
              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => onSelectDay(dayNum)}
                  aria-label={`Day ${dayNum}, ${dropsDone} of 3 drops completed`}
                  aria-current={isCurrent ? 'date' : undefined}
                  className={`h-8 text-[11px] font-mono tabular-nums border transition-colors ${
                    isCurrent
                      ? 'bg-[#9A3412] text-white border-[#9A3412] dark:bg-[#F5C542] dark:text-[#060B19] dark:border-[#F5C542] font-semibold'
                      : dropsDone === 3
                        ? 'bg-[#14532D]/15 text-[#14532D] border-[#14532D]/40 dark:bg-[#34D399]/15 dark:text-[#34D399] dark:border-[#34D399]/40'
                        : dropsDone > 0
                          ? 'bg-[#F4EFE7] dark:bg-[#17254A] text-[#9A3412] dark:text-[#F5C542] border-[#D6CEBE] dark:border-[#2C4278]'
                          : 'bg-[#FBF9F5] dark:bg-[#0A1128] text-[#78716C] dark:text-[#98A8C8] border-[#E5DFD5] dark:border-[#1E2E54] hover:border-[#9A3412]'
                  }`}
                >
                  {String(dayNum).padStart(2, '0')}
                </button>
              );
            })}
          </div>
        </div>

        {translateError && (
          <p className="text-xs text-[#9A3412] dark:text-[#F5C542]">{translateError}</p>
        )}
      </section>

      {/* 3 Visual Fruit Cue Cards (Morning 08:00 · Afternoon 13:00 · Evening 20:00) */}
      <section
        aria-label="Three Daily Tree of Life Cue Cards"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
      >
        {dropCards.map((card) => {
          const dropKey = `${activeDay}_${card.slot}`;
          const isApplied = Boolean(trioState.appliedDrops[dropKey]);
          const isSavedInLedger = archiveEntries.some(
            (e) => e.deckId === card.deck.id && e.day === card.keyItem.day
          );
          const tCacheKey = `${card.deck.id}:${activeDay}:${translateLang}`;
          const translated = translateLang !== 'en' ? translationCache[tCacheKey] : null;

          const displayTitle =
            translateLang !== 'en' && translated
              ? translated.title
              : card.keyItem.key_title_en;
          const displayInsight =
            translateLang !== 'en' && translated
              ? translated.insight
              : card.keyItem.insight_en;
          const displayAction =
            translateLang !== 'en' && translated
              ? translated.actionPrompt
              : card.keyItem.action_prompt_en;

          const cardWhatsAppUrl = buildWhatsAppUrl(
            card.deck,
            card.keyItem,
            whatsappNumber,
            card.fruit
          );

          const handleSpeakCard = () => {
            if (isSpeaking) {
              onStopSpeaking();
              return;
            }
            const speechText = `${card.areaBadge}. Fruit ${card.fruit.id} of 12: ${card.fruit.name}. From ${card.deck.title}. ${displayTitle}. ${displayInsight}. Bear Fruit Today: ${displayAction}`;
            onReadAloud(speechText, activeLangMeta.speechLang);
          };

          return (
            <article
              key={card.slot}
              className={`hc-surface bg-white dark:bg-[#101B38] border transition-colors flex flex-col justify-between ${
                isApplied
                  ? 'border-[#15803D] dark:border-[#34D399]'
                  : 'border-[#E5DFD5] dark:border-[#1E2E54]'
              }`}
            >
              <div className="p-6 space-y-5">
                {/* Cue Card Top Banner: Drop Time + Growth Dimension + Botanical Fruit Icon */}
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E5DFD5] dark:border-[#1E2E54]">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                      <span className={`font-semibold ${card.accentText}`}>
                        {card.timeLabel}
                      </span>
                      <span aria-hidden="true" className="text-[#78716C] dark:text-[#98A8C8]">
                        ·
                      </span>
                      <span className="text-[#78716C] dark:text-[#98A8C8]">
                        FRUIT #{card.fruit.id} OF 12
                      </span>
                    </div>

                    {/* Explicit Perspective Identification requested by user */}
                    <p className={`text-xs font-semibold ${card.accentText}`}>
                      {card.areaBadge}
                    </p>
                    <p className="text-sm font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
                      {card.fruit.botanicalName} ({card.fruit.shortName})
                    </p>
                  </div>

                  {/* Botanical Fruit Emblem */}
                  <FruitGlyph
                    fruitId={card.fruit.id}
                    slot={card.slot}
                    size="md"
                    matured={isApplied}
                  />
                </div>

                {/* Active Book Slot Selector */}
                <div className="bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#E5DFD5] dark:border-[#1E2E54] p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[#78716C] dark:text-[#98A8C8]">
                    <span>Active {card.slot} book</span>
                    <span className="font-mono">{card.keyItem.chapter_ref}</span>
                  </div>
                  <select
                    aria-label={`Select book for ${card.slot} drop`}
                    value={card.deck.id}
                    onChange={(e) =>
                      onUpdateTrioSlots({ [card.slot]: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#101B38] border border-[#D6CEBE] dark:border-[#1E2E54] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] dark:text-[#F4F7FB]"
                  >
                    {decks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} — {d.author}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Cue Card Key Title & Distilled Insight */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-[#78716C] dark:text-[#98A8C8]">
                    <span>
                      Day {String(card.keyItem.day).padStart(2, '0')} · {card.keyItem.arc_phase}
                    </span>
                    <span>{card.keyItem.topic_en}</span>
                  </div>

                  <h2 className="text-xl font-serif font-semibold leading-snug text-[#1C1917] dark:text-[#F4F7FB]">
                    “{displayTitle}”
                  </h2>

                  {translatingSlot === card.slot ? (
                    <div className="py-4 flex items-center gap-2 text-xs text-[#78716C] dark:text-[#98A8C8]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Translating into {activeLangMeta.label}…</span>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed text-[#292524] dark:text-[#D5DFEE]">
                      {displayInsight}
                    </p>
                  )}
                </div>

                {/* Bear Fruit Today Action Box (Clean surface + hairline border, zero border-l-4) */}
                <div className="bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#E5DFD5] dark:border-[#1E2E54] p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={`font-mono font-semibold ${card.accentText}`}>
                      BEAR FRUIT PROMPT · {card.fruit.shortName.toUpperCase()}
                    </span>
                    <span className="text-[#78716C] dark:text-[#98A8C8]">
                      {card.fruit.dimension}
                    </span>
                  </div>
                  <p className="text-sm font-serif italic text-[#1C1917] dark:text-[#F4F7FB] leading-relaxed">
                    “{displayAction}”
                  </p>
                </div>

                {/* Optional Deepen Drawer (Builder Witness + Biblical Headwater + Historical Precedent) */}
                {expandedDeepenSlot === card.slot && (
                  <div className="bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#E5DFD5] dark:border-[#1E2E54] p-4 space-y-3 text-xs">
                    <div className="space-y-1">
                      <p className="font-mono text-[11px] text-[#9A3412] dark:text-[#F5C542]">
                        BUILDER &amp; THINKER WITNESS · {card.fruit.builderAuthor}
                      </p>
                      <p className="text-[#292524] dark:text-[#D5DFEE] leading-relaxed">
                        “{card.fruit.builderQuote}”
                      </p>
                    </div>
                    <div className="space-y-1 pt-2 border-t border-[#E5DFD5] dark:border-[#1E2E54]">
                      <p className="font-mono text-[11px] text-[#0369A1] dark:text-[#38BDF8]">
                        BIBLICAL HEADWATER · {card.fruit.scriptureRef}
                      </p>
                      <p className="italic text-[#292524] dark:text-[#D5DFEE] leading-relaxed">
                        {card.fruit.scriptureText}
                      </p>
                    </div>
                    <div className="space-y-1 pt-2 border-t border-[#E5DFD5] dark:border-[#1E2E54]">
                      <p className="font-mono text-[11px] text-[#15803D] dark:text-[#34D399]">
                        HISTORICAL PRECEDENT · {card.fruit.historicalRef}
                      </p>
                      <p className="text-[#292524] dark:text-[#D5DFEE] leading-relaxed">
                        {card.fruit.historicalNote}
                      </p>
                    </div>
                  </div>
                )}

                {/* Optional Reflection Composer for this Cue Card */}
                {reflectingSlot === card.slot && (
                  <form
                    onSubmit={(e) => handleSaveSlotReflection(e, card)}
                    className="bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#E5DFD5] dark:border-[#1E2E54] p-4 space-y-3"
                  >
                    <label
                      htmlFor={`reflect-${card.slot}`}
                      className="block text-xs font-medium text-[#1C1917] dark:text-[#F4F7FB]"
                    >
                      Save Fruit #{card.fruit.id} Reflection to Ledger
                    </label>
                    <textarea
                      id={`reflect-${card.slot}`}
                      rows={3}
                      value={reflectionDraft}
                      onChange={(e) => setReflectionDraft(e.target.value)}
                      placeholder={`How are you practicing ${card.fruit.shortName} (${card.areaBadge.toLowerCase()}) today?`}
                      className="w-full bg-white dark:bg-[#101B38] border border-[#D6CEBE] dark:border-[#1E2E54] p-2.5 text-xs text-[#1C1917] dark:text-[#F4F7FB]"
                    />
                    <input
                      type="text"
                      value={tagsDraft}
                      onChange={(e) => setTagsDraft(e.target.value)}
                      placeholder="Tags (comma separated)"
                      className="w-full bg-white dark:bg-[#101B38] border border-[#D6CEBE] dark:border-[#1E2E54] px-2.5 py-1.5 text-xs text-[#1C1917] dark:text-[#F4F7FB]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReflectingSlot(null)}
                        className="px-3 py-1.5 text-xs border border-[#D6CEBE] dark:border-[#1E2E54]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 text-xs font-medium bg-[#9A3412] text-white dark:bg-[#F5C542] dark:text-[#060B19]"
                      >
                        Save to Ledger
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Cue Card Bottom Action Footer */}
              <div className="px-6 py-4 border-t border-[#E5DFD5] dark:border-[#1E2E54] bg-[#FBF9F5]/60 dark:bg-[#0A1128]/60 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onToggleDropComplete(activeDay, card.slot, card.deck.id)
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isApplied
                        ? 'bg-[#15803D] text-white dark:bg-[#34D399] dark:text-[#060B19]'
                        : 'bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isApplied ? 'Fruit Applied' : 'Mark Applied'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenReflectionForSlot(card)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] text-[#1C1917] dark:text-[#F4F7FB] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
                  >
                    {isSavedInLedger ? (
                      <BookmarkCheck
                        className="w-3.5 h-3.5 text-[#9A3412] dark:text-[#F5C542]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isSavedInLedger ? 'Saved' : 'Save to Ledger'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedDeepenSlot((prev) =>
                        prev === card.slot ? null : card.slot
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#9A3412] dark:text-[#F5C542] hover:underline"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {expandedDeepenSlot === card.slot
                        ? 'Hide Fruit Roots'
                        : 'Inspect Fruit Roots'}
                    </span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSpeakCard}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[#D6CEBE] dark:border-[#1E2E54] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
                      title="Listen aloud"
                    >
                      {isSpeaking ? (
                        <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>Audio</span>
                    </button>

                    <a
                      href={cardWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-[#15803D] text-white hover:opacity-90"
                      title="Send this Fruit Cue Card on WhatsApp"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Evening Stewardship Check-In & Day 30 Synthesis Engine */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#15803D] dark:text-[#34D399]">
                EVENING STEWARDSHIP CHECK-IN · GRATITUDE &amp; FRUIT CIRCULATION
              </p>
              <h3 className="text-xl font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
                Day {String(activeDay).padStart(2, '0')} Harvest Synthesis Note
              </h3>
            </div>
            <span className="text-xs text-[#78716C] dark:text-[#98A8C8]">
              Auto-saved offline
            </span>
          </div>

          <textarea
            rows={3}
            value={stewardshipDraft}
            onChange={(e) => setStewardshipDraft(e.target.value)}
            placeholder="Record one area of insight gained, one responsibility stewarded, and one act of maturity shared with others today..."
            className="w-full bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#D6CEBE] dark:border-[#1E2E54] p-3 text-sm text-[#1C1917] dark:text-[#F4F7FB]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#78716C] dark:text-[#98A8C8]">
              Stores directly to your local &amp; cloud ledger
            </span>
            <button
              type="button"
              onClick={() => {
                onSaveStewardshipNote(activeDay, stewardshipDraft.trim());
                if (stewardshipDraft.trim()) {
                  onArchiveKey(
                    eveningDeck,
                    eveningKey,
                    stewardshipDraft.trim(),
                    [
                      `Day ${activeDay} Synthesis`,
                      getFruitForDayAndSlot(activeDay, 'evening').shortName,
                      'Stewardship',
                    ]
                  );
                }
              }}
              className="px-4 py-2 text-xs font-medium bg-[#9A3412] text-white dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90"
            >
              Save Evening Stewardship Reflection
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-mono text-[#9A3412] dark:text-[#F5C542]">
              DAY 30 SYNTHESIS ENGINE · CONDUIT ALIGNMENT
            </p>
            <h3 className="text-xl font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
              Monthly Trio &amp; 12th Fruit Convergence
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#D5DFEE]">
              Your Morning book (<strong>{morningDeck.title}</strong>), Afternoon book (
              <strong>{afternoonDeck.title}</strong>), and Evening book (
              <strong>{eveningDeck.title}</strong>) converge across 4 weeks into the 12th Fruit:
              Sovereign Source (<em>Revelation 22:1–2</em>).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E5DFD5] dark:border-[#1E2E54]">
            <button
              type="button"
              onClick={() => onNavigate('banquet')}
              className="px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90"
            >
              Open 4-Week Banquet Table
            </button>
            <button
              type="button"
              onClick={() => onNavigate('observatory')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
            >
              <Compass className="w-3.5 h-3.5 text-[#0369A1] dark:text-[#38BDF8]" aria-hidden="true" />
              <span>Open 3D Tree Observatory</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
