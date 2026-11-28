import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarPlus,
  Check,
  Compass,
  Copy,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  ActiveTab,
  ActiveTrioSlots,
  DailyReminderSettings,
  DailyScheduleTimes,
  DateFormatMode,
  GrowthPlanProfile,
  TrioHarvestState,
  WisdomDeck,
  WisdomKeyItem,
} from '../types/wisdom';
import { TREE_OF_LIFE_HERO_IMAGE } from '../data/masterVaultDecks';
import { getFruitForDayAndSlot, getWeekFromDay, TWELVE_FRUITS } from '../data/twelveFruits';
import { formatLocalizedDate } from '../lib/dateLocale';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  downloadDailyCalendarReminder,
} from '../lib/notifications';
import { FruitGlyph } from './FruitGlyph';
import { PWAInstallButton } from './PWAInstallButton';

interface StartHereRoadmapProps {
  decks: WisdomDeck[];
  activeDeck: WisdomDeck;
  activeDay: number;
  currentKey: WisdomKeyItem;
  trioState: TrioHarvestState;
  archiveCount: number;
  dateFormat: DateFormatMode;
  timeZone: string;
  now: Date;
  reminderSettings: DailyReminderSettings;
  notificationPermission: NotificationPermission | 'unsupported';
  isSignedIn: boolean;
  onUpdateTrioSlots: (patch: Partial<ActiveTrioSlots>) => void;
  onUpdateScheduleTimes: (patch: Partial<DailyScheduleTimes>) => void;
  onApplyGrowthPlan: (plan: GrowthPlanProfile, slots: ActiveTrioSlots) => void;
  onUpdateReminder: (patch: Partial<DailyReminderSettings>) => void;
  onEnableNotifications: () => Promise<void>;
  onSendTestNotification: () => Promise<void>;
  onNavigate: (tab: ActiveTab) => void;
  onSignIn: () => void;
}

interface GrowthFocusOption {
  id: string;
  focusLabel: string;
  subtitle: string;
  bookId: string;
  bookTitle: string;
  author: string;
  fruitId: number;
}

const INSIGHT_OPTIONS: GrowthFocusOption[] = [
  {
    id: 'cognitive_clarity',
    focusLabel: 'Cognitive Clarity & Self-Awareness',
    subtitle: 'Uncover blind spots, confirmation bias, and self-delusion',
    bookId: 'wk_000_not_so_smart',
    bookTitle: 'You Are Not So Smart',
    author: 'David McRaney',
    fruitId: 1,
  },
  {
    id: 'first_principles',
    focusLabel: 'First Principles & Specific Knowledge',
    subtitle: 'Clear thinking, judgment, and authentic leverage',
    bookId: 'wk_001_naval',
    bookTitle: 'The Almanack of Naval Ravikant',
    author: 'Eric Jorgenson',
    fruitId: 4,
  },
  {
    id: 'mental_models',
    focusLabel: 'Multidisciplinary Mental Models',
    subtitle: 'Inversion, latticework models, and avoiding folly',
    bookId: 'wk_002_munger',
    bookTitle: "Poor Charlie's Almanack",
    author: 'Charles T. Munger',
    fruitId: 4,
  },
  {
    id: 'atomic_compounding',
    focusLabel: 'Identity-Based Habits & 1% Gains',
    subtitle: 'Tiny daily cues that compound into automatic excellence',
    bookId: 'wk_006_atomic_habits',
    bookTitle: 'Atomic Habits',
    author: 'James Clear',
    fruitId: 7,
  },
  {
    id: 'deep_focus',
    focusLabel: 'Undistracted Focus & Deep Craft',
    subtitle: 'Protect cognitive intensity in a distracted world',
    bookId: 'wk_010_deep_work',
    bookTitle: 'Deep Work',
    author: 'Cal Newport',
    fruitId: 10,
  },
];

const RESPONSIBILITY_OPTIONS: GrowthFocusOption[] = [
  {
    id: 'radical_truth',
    focusLabel: 'Radical Truth & Systematized Decisions',
    subtitle: 'Turn painful realities into repeatable operating principles',
    bookId: 'wk_011_principles',
    bookTitle: 'Principles: Life and Work',
    author: 'Ray Dalio',
    fruitId: 2,
  },
  {
    id: 'zero_to_one',
    focusLabel: 'Original Creation & Zero-to-One Strategy',
    subtitle: 'Build distinct value instead of competing on crowded ground',
    bookId: 'wk_012_zero_to_one',
    bookTitle: 'Zero to One',
    author: 'Peter Thiel',
    fruitId: 5,
  },
  {
    id: 'systems_stewardship',
    focusLabel: 'Feedback Loops & Systems Architecture',
    subtitle: 'Find high-leverage intervention points in complex systems',
    bookId: 'wk_014_systems',
    bookTitle: 'Thinking in Systems',
    author: 'Donella H. Meadows',
    fruitId: 8,
  },
  {
    id: 'high_output_leadership',
    focusLabel: 'High-Leverage Team & Operational Stewardship',
    subtitle: 'Elevate the output and clarity of everyone you lead',
    bookId: 'wk_016_grove',
    bookTitle: 'High Output Management',
    author: 'Andrew S. Grove',
    fruitId: 11,
  },
  {
    id: 'margin_of_safety',
    focusLabel: 'Margin of Safety & Long-Horizon Capital',
    subtitle: 'Steward resources with emotional discipline across cycles',
    bookId: 'wk_017_graham',
    bookTitle: 'The Intelligent Investor',
    author: 'Benjamin Graham',
    fruitId: 2,
  },
];

const MATURITY_OPTIONS: GrowthFocusOption[] = [
  {
    id: 'sovereign_conduit',
    focusLabel: 'Sovereign Source & Tree of Life Architecture',
    subtitle: 'Remain a pure conduit where the 12 fruits ripen in season',
    bookId: 'wk_021_tree_of_life',
    bookTitle: 'Tree of Life Architecture & AI Cycles',
    author: 'William Hardrick',
    fruitId: 12,
  },
  {
    id: 'inner_citadel',
    focusLabel: 'Inner Stillness & Unshakeable Equanimity',
    subtitle: 'Govern your inner response with calm dignity under pressure',
    bookId: 'wk_022_meditations',
    bookTitle: 'Meditations',
    author: 'Marcus Aurelius',
    fruitId: 3,
  },
  {
    id: 'river_of_life',
    focusLabel: 'Biblical Headwaters & 12-Season Fruitfulness',
    subtitle: 'Rooted by the crystal stream of Proverbs and Revelation 22',
    bookId: 'wk_023_proverbs_rev22',
    bookTitle: 'The Book of Proverbs & Revelation 22',
    author: 'Solomon & John of Patmos',
    fruitId: 9,
  },
  {
    id: 'courageous_meaning',
    focusLabel: 'Purpose, Courage & Inner Freedom',
    subtitle: 'Transform every circumstance into purposeful service',
    bookId: 'wk_024_frankl',
    bookTitle: "Man's Search for Meaning",
    author: 'Viktor E. Frankl',
    fruitId: 6,
  },
  {
    id: 'generous_banquet',
    focusLabel: 'Generous Circulation & Open Banquet Table',
    subtitle: 'Turn accumulated harvest into blessing for others',
    bookId: 'wk_025_generous_table',
    bookTitle: 'The Generous Table & Stewardship',
    author: 'Wisdom Keys Collective',
    fruitId: 10,
  },
];

export const StartHereRoadmap: React.FC<StartHereRoadmapProps> = ({
  decks,
  activeDay,
  trioState,
  archiveCount,
  dateFormat,
  timeZone,
  now,
  reminderSettings,
  notificationPermission,
  isSignedIn,
  onUpdateScheduleTimes,
  onApplyGrowthPlan,
  onUpdateReminder,
  onEnableNotifications,
  onSendTestNotification,
  onNavigate,
  onSignIn,
}) => {
  const [heroBroken, setHeroBroken] = useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  const [selectedInsightId, setSelectedInsightId] = useState<string>(() => {
    const found = INSIGHT_OPTIONS.find((o) => o.bookId === trioState.activeTrio.morning);
    return found?.id || INSIGHT_OPTIONS[0].id;
  });
  const [selectedResponsibilityId, setSelectedResponsibilityId] = useState<string>(() => {
    const found = RESPONSIBILITY_OPTIONS.find((o) => o.bookId === trioState.activeTrio.afternoon);
    return found?.id || RESPONSIBILITY_OPTIONS[0].id;
  });
  const [selectedMaturityId, setSelectedMaturityId] = useState<string>(() => {
    const found = MATURITY_OPTIONS.find((o) => o.bookId === trioState.activeTrio.evening);
    return found?.id || MATURITY_OPTIONS[0].id;
  });
  const [dailyMinutes, setDailyMinutes] = useState<5 | 10 | 15>(
    trioState.growthPlan?.dailyMinutes || 10
  );

  const currentWeek = getWeekFromDay(activeDay);

  const morningFruit = useMemo(
    () => getFruitForDayAndSlot(activeDay, 'morning'),
    [activeDay]
  );
  const afternoonFruit = useMemo(
    () => getFruitForDayAndSlot(activeDay, 'afternoon'),
    [activeDay]
  );
  const eveningFruit = useMemo(
    () => getFruitForDayAndSlot(activeDay, 'evening'),
    [activeDay]
  );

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

  const morningKey = useMemo(
    () => morningBook.keys.find((k) => k.day === activeDay) || morningBook.keys[0],
    [morningBook, activeDay]
  );

  const whatsAppHref = buildWhatsAppUrl(
    morningBook,
    morningKey,
    reminderSettings.whatsappNumber,
    morningFruit
  );

  const handleCopyForWhatsApp = async () => {
    const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const text = buildWhatsAppMessage(morningBook, morningKey, appUrl, morningFruit);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhatsApp(true);
      window.setTimeout(() => setCopiedWhatsApp(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleActivatePlan = () => {
    const insightOpt =
      INSIGHT_OPTIONS.find((o) => o.id === selectedInsightId) || INSIGHT_OPTIONS[0];
    const respOpt =
      RESPONSIBILITY_OPTIONS.find((o) => o.id === selectedResponsibilityId) ||
      RESPONSIBILITY_OPTIONS[0];
    const matOpt =
      MATURITY_OPTIONS.find((o) => o.id === selectedMaturityId) || MATURITY_OPTIONS[0];

    const newSlots: ActiveTrioSlots = {
      morning: insightOpt.bookId,
      afternoon: respOpt.bookId,
      evening: matOpt.bookId,
    };

    const newPlan: GrowthPlanProfile = {
      completedQuiz: true,
      insightFocus: insightOpt.focusLabel,
      responsibilityFocus: respOpt.focusLabel,
      maturityFocus: matOpt.focusLabel,
      dailyMinutes,
    };

    onApplyGrowthPlan(newPlan, newSlots);
  };

  const remindersReady = reminderSettings.enabled && notificationPermission === 'granted';
  const totalDropsCompleted = Object.keys(trioState.appliedDrops).filter(
    (k) => trioState.appliedDrops[k]
  ).length;

  const maturedFruitsCount = useMemo(() => {
    const manualMatured = Object.keys(trioState.maturedFruits).filter(
      (k) => trioState.maturedFruits[Number(k)]
    ).length;
    const unlockedWeeks = Math.min(
      4,
      Math.ceil((activeDay + Math.floor(totalDropsCompleted / 3)) / 7)
    );
    return Math.max(manualMatured, Math.min(12, Math.max(3, unlockedWeeks * 3)));
  }, [activeDay, totalDropsCompleted, trioState.maturedFruits]);

  return (
    <div className="space-y-10">
      {/* 4-Metric Harvest Observatory KPI Strip */}
      <section
        aria-label="Observatory Progress Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#98A8C8]">
            <span>30-Day Immersion</span>
            <span className="font-mono tabular-nums text-[#9A3412] dark:text-[#F5C542]">
              Week {currentWeek} of 4
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-serif font-semibold font-mono tabular-nums text-[#1C1917] dark:text-[#F4F7FB]">
              Day {String(activeDay).padStart(2, '0')}{' '}
              <span className="text-sm font-normal text-[#78716C] dark:text-[#98A8C8]">/ 30</span>
            </p>
            <button
              type="button"
              onClick={() => onNavigate('reader')}
              className="text-xs font-medium text-[#9A3412] dark:text-[#F5C542] hover:underline"
            >
              Open Drops →
            </button>
          </div>
        </div>

        <div className="hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#98A8C8]">
            <span>Daily Cue Drops Applied</span>
            <span className="font-mono tabular-nums text-[#15803D] dark:text-[#34D399]">
              3 Drops / Day
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-serif font-semibold font-mono tabular-nums text-[#1C1917] dark:text-[#F4F7FB]">
              {totalDropsCompleted}{' '}
              <span className="text-sm font-normal text-[#78716C] dark:text-[#98A8C8]">/ 90</span>
            </p>
            <span className="text-xs text-[#78716C] dark:text-[#98A8C8]">
              08:00 · 13:00 · 20:00
            </span>
          </div>
        </div>

        <div className="hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#98A8C8]">
            <span>Tree of Life Harvest</span>
            <span className="font-mono tabular-nums text-[#0369A1] dark:text-[#38BDF8]">
              3 Fruits / Week
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-serif font-semibold font-mono tabular-nums text-[#1C1917] dark:text-[#F4F7FB]">
              {maturedFruitsCount}{' '}
              <span className="text-sm font-normal text-[#78716C] dark:text-[#98A8C8]">
                / 12 Fruits
              </span>
            </p>
            <button
              type="button"
              onClick={() => onNavigate('banquet')}
              className="text-xs font-medium text-[#0369A1] dark:text-[#38BDF8] hover:underline"
            >
              Banquet Table →
            </button>
          </div>
        </div>

        <div className="hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#98A8C8]">
            <span>Master Vault &amp; Ledger</span>
            <span className="font-mono tabular-nums text-[#9A3412] dark:text-[#F5C542]">
              {archiveCount} Saved
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-serif font-semibold font-mono tabular-nums text-[#1C1917] dark:text-[#F4F7FB]">
              {decks.length}{' '}
              <span className="text-sm font-normal text-[#78716C] dark:text-[#98A8C8]">Books</span>
            </p>
            <button
              type="button"
              onClick={() => onNavigate('observatory')}
              className="text-xs font-medium text-[#9A3412] dark:text-[#F5C542] hover:underline"
            >
              3D Tree →
            </button>
          </div>
        </div>
      </section>

      {/* Tree of Life Hero + Today's 3 Dropping Fruit Cue Cards Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-7 sm:p-9 flex flex-col justify-between space-y-7">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#78716C] dark:text-[#98A8C8]">
              <span className="font-medium text-[#9A3412] dark:text-[#F5C542]">
                Source → Stream → Fruit
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatLocalizedDate(now, dateFormat, timeZone)}
              </span>
              <span aria-hidden="true">·</span>
              <span>3 Visual Fruit Cue Cards Daily</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-serif font-semibold leading-[1.12] text-[#1C1917] dark:text-[#F4F7FB]">
              Three Fruits Drop From the Tree of Life Every Day.
            </h1>

            <p className="text-base leading-relaxed text-[#44403C] dark:text-[#D5DFEE] max-w-2xl">
              Each day at <span className="font-mono">08:00</span>,{' '}
              <span className="font-mono">13:00</span>, and{' '}
              <span className="font-mono">20:00</span>, a visual cue card bearing one of the{' '}
              <strong>12 Fruits of the Tree of Life</strong> drops from your active 3-book trio—so
              you always see the exact <strong>Area of Insight</strong> you are gaining, the{' '}
              <strong>Area of Responsibility</strong> you are developing, and the{' '}
              <strong>Area of Maturity</strong> you are working on.
            </p>
          </div>

          {/* Today's 3 Fruit Cue Drops Strip */}
          <div className="pt-5 border-t border-[#E5DFD5] dark:border-[#1E2E54] space-y-4">
            <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#98A8C8]">
              <span className="font-medium text-[#1C1917] dark:text-[#F4F7FB]">
                Today’s 3 Tree of Life Fruit Cue Cards (Day {String(activeDay).padStart(2, '0')} · Week {currentWeek})
              </span>
              <button
                type="button"
                onClick={() => onNavigate('reader')}
                className="text-[#9A3412] dark:text-[#F5C542] hover:underline font-medium"
              >
                Read All 3 Cue Cards →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Morning Drop Preview */}
              <button
                type="button"
                onClick={() => onNavigate('reader')}
                className="text-left p-3.5 border border-[#E5DFD5] dark:border-[#1E2E54] bg-[#FBF9F5] dark:bg-[#0A1128] hover:border-[#9A3412] dark:hover:border-[#F5C542] transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono tabular-nums text-[#9A3412] dark:text-[#F5C542]">
                    {trioState.scheduleTimes.morning} · INSIGHT
                  </span>
                  <FruitGlyph fruitId={morningFruit.id} slot="morning" size="sm" />
                </div>
                <p className="text-xs font-medium text-[#1C1917] dark:text-[#F4F7FB] truncate">
                  Fruit {morningFruit.id}: {morningFruit.shortName}
                </p>
                <p className="text-[11px] text-[#78716C] dark:text-[#98A8C8] truncate">
                  {morningBook.title}
                </p>
              </button>

              {/* Afternoon Drop Preview */}
              <button
                type="button"
                onClick={() => onNavigate('reader')}
                className="text-left p-3.5 border border-[#E5DFD5] dark:border-[#1E2E54] bg-[#FBF9F5] dark:bg-[#0A1128] hover:border-[#0369A1] dark:hover:border-[#38BDF8] transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono tabular-nums text-[#0369A1] dark:text-[#38BDF8]">
                    {trioState.scheduleTimes.afternoon} · RESPONSIBILITY
                  </span>
                  <FruitGlyph fruitId={afternoonFruit.id} slot="afternoon" size="sm" />
                </div>
                <p className="text-xs font-medium text-[#1C1917] dark:text-[#F4F7FB] truncate">
                  Fruit {afternoonFruit.id}: {afternoonFruit.shortName}
                </p>
                <p className="text-[11px] text-[#78716C] dark:text-[#98A8C8] truncate">
                  {afternoonBook.title}
                </p>
              </button>

              {/* Evening Drop Preview */}
              <button
                type="button"
                onClick={() => onNavigate('reader')}
                className="text-left p-3.5 border border-[#E5DFD5] dark:border-[#1E2E54] bg-[#FBF9F5] dark:bg-[#0A1128] hover:border-[#15803D] dark:hover:border-[#34D399] transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono tabular-nums text-[#15803D] dark:text-[#34D399]">
                    {trioState.scheduleTimes.evening} · MATURITY
                  </span>
                  <FruitGlyph fruitId={eveningFruit.id} slot="evening" size="sm" />
                </div>
                <p className="text-xs font-medium text-[#1C1917] dark:text-[#F4F7FB] truncate">
                  Fruit {eveningFruit.id}: {eveningFruit.shortName}
                </p>
                <p className="text-[11px] text-[#78716C] dark:text-[#98A8C8] truncate">
                  {eveningBook.title}
                </p>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('reader')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#9A3412] text-white dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <span>Open Today’s 3 Fruit Cue Cards</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('observatory')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] text-[#1C1917] dark:text-[#F4F7FB] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A] transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="w-3.5 h-3.5 text-[#0369A1] dark:text-[#38BDF8]" aria-hidden="true" />
                <span>Explore 3D Tree of Life</span>
              </button>

              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] text-[#1C1917] dark:text-[#F4F7FB] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                <span>Send Morning Fruit to WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Hero Frame: Tree of Life Astronomical Observatory */}
        <div className="lg:col-span-5 relative min-h-[340px] border border-[#E5DFD5] dark:border-[#1E2E54] overflow-hidden bg-[#060B19] flex flex-col justify-between">
          {!heroBroken ? (
            <img
              src={TREE_OF_LIFE_HERO_IMAGE}
              alt="The Tree of Life bearing 12 luminous fruits beside the crystal River of Life"
              referrerPolicy="no-referrer"
              onError={() => setHeroBroken(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#101B38] to-[#060B19]" />
          )}

          <div className="relative z-10 p-6 flex items-center justify-between">
            <span className="px-2.5 py-1 text-[11px] font-mono bg-[#060B19]/85 text-[#F5C542] border border-[#1E2E54]">
              REV 22:1–2 · 12 MANNER OF FRUITS
            </span>
            <button
              type="button"
              onClick={() => onNavigate('banquet')}
              className="px-2.5 py-1 text-[11px] font-medium bg-[#060B19]/85 text-[#F4F7FB] border border-[#1E2E54] hover:border-[#F5C542]"
            >
              View All 12 Fruits →
            </button>
          </div>

          <div className="relative z-10 bg-gradient-to-t from-[#060B19] via-[#060B19]/85 to-transparent p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-3">
              <FruitGlyph fruitId={morningFruit.id} slot="morning" size="md" />
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#F5C542]">
                  Morning Fruit #{morningFruit.id} · Area of {morningFruit.dimension}
                </p>
                <p className="text-base font-serif font-semibold text-[#F4F7FB] truncate">
                  {morningFruit.botanicalName} — “{morningKey.key_title_en}”
                </p>
              </div>
            </div>
            <p className="text-xs text-[#D5DFEE] italic leading-relaxed">
              “{morningKey.action_prompt_en}”
            </p>
          </div>
        </div>
      </section>

      {/* Deepstash-Inspired Interactive Personal Growth Plan Builder */}
      <section
        aria-label="Choose Your Personal Growth Plan"
        className="hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD5] dark:border-[#1E2E54] pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-mono uppercase tracking-wider text-[#9A3412] dark:text-[#F5C542]">
              Personal Growth Plan Selector · Choose Your 3 Areas
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
              Customize Your 3 Daily Tree of Life Fruit Drops
            </h2>
            <p className="text-sm text-[#57534E] dark:text-[#98A8C8] max-w-3xl">
              Choose the specific <strong>Area of Insight</strong> you are gaining in the morning,
              the <strong>Area of Responsibility</strong> you are developing at midday, and the{' '}
              <strong>Area of Maturity</strong> you are cultivating each evening.
            </p>
          </div>

          {/* Daily Rhythm Commitment */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#78716C] dark:text-[#98A8C8]">Daily Rhythm:</span>
            {([5, 10, 15] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setDailyMinutes(mins)}
                className={`px-3 py-1.5 text-xs font-mono tabular-nums border transition-colors ${
                  dailyMinutes === mins
                    ? 'bg-[#9A3412] text-white border-[#9A3412] dark:bg-[#F5C542] dark:text-[#060B19] dark:border-[#F5C542] font-semibold'
                    : 'bg-[#FBF9F5] dark:bg-[#0A1128] text-[#57534E] dark:text-[#98A8C8] border-[#D6CEBE] dark:border-[#1E2E54]'
                }`}
              >
                {mins} min/day
              </button>
            ))}
          </div>
        </div>

        {/* 3 Growth Columns: Insight (08:00), Responsibility (13:00), Maturity (20:00) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Area of Insight (08:00 Morning Drop) */}
          <div className="border border-[#E5DFD5] dark:border-[#1E2E54] bg-[#FBF9F5] dark:bg-[#0A1128] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5DFD5] dark:border-[#1E2E54] pb-3">
              <div>
                <p className="text-xs font-mono text-[#9A3412] dark:text-[#F5C542]">
                  08:00 MORNING DROP · FRUIT #{morningFruit.id}
                </p>
                <h3 className="text-lg font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
                  1. Area of Insight We Are Gaining
                </h3>
              </div>
              <FruitGlyph fruitId={morningFruit.id} slot="morning" size="sm" />
            </div>

            <div className="space-y-2.5">
              {INSIGHT_OPTIONS.map((opt) => {
                const active = selectedInsightId === opt.id;
                const fruit = TWELVE_FRUITS[opt.fruitId - 1];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedInsightId(opt.id)}
                    className={`w-full text-left p-3.5 border transition-colors space-y-1.5 ${
                      active
                        ? 'border-[#9A3412] dark:border-[#F5C542] bg-white dark:bg-[#101B38]'
                        : 'border-[#E5DFD5] dark:border-[#1E2E54] bg-white/60 dark:bg-[#101B38]/40 hover:border-[#9A3412]/60 dark:hover:border-[#F5C542]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
                        {opt.focusLabel}
                      </span>
                      {active && (
                        <Check className="w-3.5 h-3.5 text-[#9A3412] dark:text-[#F5C542] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#57534E] dark:text-[#98A8C8] leading-snug">
                      {opt.subtitle}
                    </p>
                    <p className="text-[11px] font-mono text-[#9A3412] dark:text-[#F5C542]">
                      Book: {opt.bookTitle} ({opt.author}) · {fruit.shortName}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column 2: Area of Responsibility (13:00 Afternoon Drop) */}
          <div className="border border-[#E5DFD5] dark:border-[#1E2E54] bg-[#FBF9F5] dark:bg-[#0A1128] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5DFD5] dark:border-[#1E2E54] pb-3">
              <div>
                <p className="text-xs font-mono text-[#0369A1] dark:text-[#38BDF8]">
                  13:00 AFTERNOON DROP · FRUIT #{afternoonFruit.id}
                </p>
                <h3 className="text-lg font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
                  2. Area of Responsibility Developing
                </h3>
              </div>
              <FruitGlyph fruitId={afternoonFruit.id} slot="afternoon" size="sm" />
            </div>

            <div className="space-y-2.5">
              {RESPONSIBILITY_OPTIONS.map((opt) => {
                const active = selectedResponsibilityId === opt.id;
                const fruit = TWELVE_FRUITS[opt.fruitId - 1];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedResponsibilityId(opt.id)}
                    className={`w-full text-left p-3.5 border transition-colors space-y-1.5 ${
                      active
                        ? 'border-[#0369A1] dark:border-[#38BDF8] bg-white dark:bg-[#101B38]'
                        : 'border-[#E5DFD5] dark:border-[#1E2E54] bg-white/60 dark:bg-[#101B38]/40 hover:border-[#0369A1]/60 dark:hover:border-[#38BDF8]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
                        {opt.focusLabel}
                      </span>
                      {active && (
                        <Check className="w-3.5 h-3.5 text-[#0369A1] dark:text-[#38BDF8] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#57534E] dark:text-[#98A8C8] leading-snug">
                      {opt.subtitle}
                    </p>
                    <p className="text-[11px] font-mono text-[#0369A1] dark:text-[#38BDF8]">
                      Book: {opt.bookTitle} ({opt.author}) · {fruit.shortName}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column 3: Area of Maturity (20:00 Evening Drop) */}
          <div className="border border-[#E5DFD5] dark:border-[#1E2E54] bg-[#FBF9F5] dark:bg-[#0A1128] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5DFD5] dark:border-[#1E2E54] pb-3">
              <div>
                <p className="text-xs font-mono text-[#15803D] dark:text-[#34D399]">
                  20:00 EVENING DROP · FRUIT #{eveningFruit.id}
                </p>
                <h3 className="text-lg font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
                  3. Area of Maturity Working On
                </h3>
              </div>
              <FruitGlyph fruitId={eveningFruit.id} slot="evening" size="sm" />
            </div>

            <div className="space-y-2.5">
              {MATURITY_OPTIONS.map((opt) => {
                const active = selectedMaturityId === opt.id;
                const fruit = TWELVE_FRUITS[opt.fruitId - 1];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedMaturityId(opt.id)}
                    className={`w-full text-left p-3.5 border transition-colors space-y-1.5 ${
                      active
                        ? 'border-[#15803D] dark:border-[#34D399] bg-white dark:bg-[#101B38]'
                        : 'border-[#E5DFD5] dark:border-[#1E2E54] bg-white/60 dark:bg-[#101B38]/40 hover:border-[#15803D]/60 dark:hover:border-[#34D399]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
                        {opt.focusLabel}
                      </span>
                      {active && (
                        <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#57534E] dark:text-[#98A8C8] leading-snug">
                      {opt.subtitle}
                    </p>
                    <p className="text-[11px] font-mono text-[#15803D] dark:text-[#34D399]">
                      Book: {opt.bookTitle} ({opt.author}) · {fruit.shortName}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Apply Growth Plan Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E5DFD5] dark:border-[#1E2E54]">
          <div className="text-xs text-[#57534E] dark:text-[#98A8C8]">
            Active Trio:{' '}
            <strong className="text-[#1C1917] dark:text-[#F4F7FB]">{morningBook.title}</strong> ·{' '}
            <strong className="text-[#1C1917] dark:text-[#F4F7FB]">{afternoonBook.title}</strong> ·{' '}
            <strong className="text-[#1C1917] dark:text-[#F4F7FB]">{eveningBook.title}</strong>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('books')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] text-[#1C1917] dark:text-[#F4F7FB] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Browse All {decks.length} Books</span>
            </button>

            <button
              type="button"
              onClick={handleActivatePlan}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#9A3412] text-white dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Apply My Growth Plan &amp; Open Today’s 3 Cue Cards</span>
            </button>
          </div>
        </div>
      </section>

      {/* Delivery, Notifications, WhatsApp & App Install Grid */}
      <section aria-label="Daily Drop Delivery & Installation" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card A: 3 Daily Drop Times, Browser Alerts & Phone Calendar (.ics) */}
        <div className="hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-6 space-y-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#98A8C8]">
              <span className="font-mono text-[#9A3412] dark:text-[#F5C542]">
                3-DROP DAILY SCHEDULE
              </span>
              <span>
                {remindersReady
                  ? `Alerts Active (${trioState.scheduleTimes.morning} · ${trioState.scheduleTimes.afternoon} · ${trioState.scheduleTimes.evening})`
                  : 'Automatic Phone & Browser Reminders'}
              </span>
            </div>
            <h3 className="text-xl font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
              3 Daily Drop Times &amp; WhatsApp Delivery
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#D5DFEE]">
              Set your Morning (Insight), Afternoon (Responsibility), and Evening (Maturity) drop
              times. Download the 3-slot phone calendar alert (.ics) or send any card via WhatsApp.
            </p>
          </div>

          {/* 3 Time Pickers */}
          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#E5DFD5] dark:border-[#1E2E54]">
            <div className="space-y-1">
              <label
                htmlFor="schedule-morning"
                className="block text-[11px] font-mono text-[#9A3412] dark:text-[#F5C542]"
              >
                Morning · Insight
              </label>
              <input
                id="schedule-morning"
                type="time"
                value={trioState.scheduleTimes.morning}
                onChange={(e) => {
                  onUpdateScheduleTimes({ morning: e.target.value });
                  onUpdateReminder({ time: e.target.value });
                }}
                className="w-full bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#D6CEBE] dark:border-[#1E2E54] px-2.5 py-1.5 text-xs font-mono tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="schedule-afternoon"
                className="block text-[11px] font-mono text-[#0369A1] dark:text-[#38BDF8]"
              >
                Afternoon · Resp.
              </label>
              <input
                id="schedule-afternoon"
                type="time"
                value={trioState.scheduleTimes.afternoon}
                onChange={(e) => {
                  onUpdateScheduleTimes({ afternoon: e.target.value });
                  onUpdateReminder({ afternoonTime: e.target.value });
                }}
                className="w-full bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#D6CEBE] dark:border-[#1E2E54] px-2.5 py-1.5 text-xs font-mono tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="schedule-evening"
                className="block text-[11px] font-mono text-[#15803D] dark:text-[#34D399]"
              >
                Evening · Maturity
              </label>
              <input
                id="schedule-evening"
                type="time"
                value={trioState.scheduleTimes.evening}
                onChange={(e) => {
                  onUpdateScheduleTimes({ evening: e.target.value });
                  onUpdateReminder({ eveningTime: e.target.value });
                }}
                className="w-full bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#D6CEBE] dark:border-[#1E2E54] px-2.5 py-1.5 text-xs font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void onEnableNotifications()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90"
            >
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{remindersReady ? 'Notifications Enabled' : 'Enable Browser Alerts'}</span>
            </button>

            <button
              type="button"
              onClick={() => void onSendTestNotification()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Test Drop Alert</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadDailyCalendarReminder(
                  trioState.scheduleTimes.morning,
                  morningBook,
                  trioState.scheduleTimes.afternoon,
                  trioState.scheduleTimes.evening
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
            >
              <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add 3 Daily Drops to Calendar (.ics)</span>
            </button>
          </div>

          {/* WhatsApp Delivery Row */}
          <div className="space-y-2 pt-3 border-t border-[#E5DFD5] dark:border-[#1E2E54]">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="tel"
                value={reminderSettings.whatsappNumber}
                onChange={(e) => onUpdateReminder({ whatsappNumber: e.target.value })}
                aria-label="Optional WhatsApp phone number with country code"
                placeholder="Optional WhatsApp # (e.g. 15551234567)"
                className="flex-1 min-w-[190px] bg-[#FBF9F5] dark:bg-[#0A1128] border border-[#D6CEBE] dark:border-[#1E2E54] px-3 py-1.5 text-xs"
              />
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#15803D] text-white hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopyForWhatsApp()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A] whitespace-nowrap shrink-0"
              >
                {copiedWhatsApp ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#14532D] dark:text-[#34D399]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Card B: Install App, 4-Week Banquet Table & Cloud Sync */}
        <div className="hc-surface bg-white dark:bg-[#101B38] border border-[#E5DFD5] dark:border-[#1E2E54] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#98A8C8]">
              <span className="font-mono text-[#0369A1] dark:text-[#38BDF8]">
                BANQUET TABLE &amp; OFFLINE PWA
              </span>
              <span>{isSignedIn ? 'Cloud Sync Active' : 'Works Offline Anytime'}</span>
            </div>
            <h3 className="text-xl font-serif font-semibold text-[#1C1917] dark:text-[#F4F7FB]">
              Install on Your Phone &amp; Inspect the 12 Fruits
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#D5DFEE]">
              Every week ripens 3 new Fruits on the Tree of Life (Weeks 1–4 = 12 Fruits). Inspect
              each fruit’s Builder Witness, Biblical Headwater, and Historical Precedent at the
              Banquet Table, or rotate the living 3D Tree Observatory.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            {([1, 2, 3, 4] as const).map((weekNum) => (
              <button
                key={weekNum}
                type="button"
                onClick={() => onNavigate('banquet')}
                className={`p-2.5 text-left border transition-colors ${
                  currentWeek === weekNum
                    ? 'border-[#9A3412] dark:border-[#F5C542] bg-[#FBF9F5] dark:bg-[#0A1128]'
                    : 'border-[#E5DFD5] dark:border-[#1E2E54] bg-[#FBF9F5]/60 dark:bg-[#0A1128]/60'
                }`}
              >
                <p className="text-[11px] font-mono text-[#9A3412] dark:text-[#F5C542]">
                  Week {weekNum}
                </p>
                <p className="text-xs font-medium text-[#1C1917] dark:text-[#F4F7FB]">
                  Fruits {(weekNum - 1) * 3 + 1}–{weekNum * 3}
                </p>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E5DFD5] dark:border-[#1E2E54] flex flex-wrap items-center gap-3">
            <PWAInstallButton variant="primary" label="Install App on Device" />
            {!isSignedIn && (
              <button
                type="button"
                onClick={onSignIn}
                className="px-4 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
              >
                Sign in with Google
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('scrollvault')}
              className="px-3.5 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#1E2E54] hover:bg-[#F4EFE7] dark:hover:bg-[#17254A]"
            >
              Open ScrollVault Bridge
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
