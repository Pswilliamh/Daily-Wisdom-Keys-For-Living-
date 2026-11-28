export type ArcPhase = 'Foundation' | 'Mechanics' | 'Fruit';

export type DateFormatMode = 'iso' | 'en-US' | 'ja-JP' | 'ja-Era';
export type BilingualLayoutMode = 'side-by-side' | 'stacked' | 'en-primary' | 'ja-primary';
export type ThemeMode = 'light' | 'dark' | 'system';
export type FontSizeMode = 'standard' | 'large' | 'xlarge';
export type ActiveTab =
  | 'start'
  | 'reader'
  | 'banquet'
  | 'observatory'
  | 'books'
  | 'archive'
  | 'scrollvault';

export type DailySlot = 'morning' | 'afternoon' | 'evening';
export type TrackType = 'MORNING' | 'AFTERNOON' | 'EVENING';
export type GrowthDimension = 'Insight' | 'Responsibility' | 'Maturity';

export type TranslationLanguage =
  | 'en'
  | 'ja'
  | 'es'
  | 'fr'
  | 'ko'
  | 'pt'
  | 'zh'
  | 'tl'
  | 'de';

export interface TranslatedKeyContent {
  title: string;
  insight: string;
  actionPrompt: string;
  topic: string;
}

export interface HarvestFruit {
  id: number; // 1..12
  week: 1 | 2 | 3 | 4;
  slot: DailySlot;
  slotTimeDefault: string;
  slotLabel: string;
  dimension: GrowthDimension;
  dimensionSubtitle: string;
  name: string;
  shortName: string;
  botanicalName: string;
  focus: string;
  archetypeBook: string;
  builderQuote: string;
  builderAuthor: string;
  scriptureRef: string;
  scriptureText: string;
  historicalRef: string;
  historicalNote: string;
  bearFruit: string;
}

export interface WisdomKeyItem {
  day: number;
  arc_phase: ArcPhase;
  chapter_ref: string;
  key_title_en: string;
  key_title_ja: string;
  insight_en: string;
  insight_ja: string;
  action_prompt_en: string;
  action_prompt_ja: string;
  topic_en: string;
  topic_ja: string;
}

export interface WisdomDeck {
  id: string;
  book_id: string;
  title: string;
  title_ja: string;
  author: string;
  author_ja: string;
  category: string;
  category_ja: string;
  track?: TrackType;
  description?: string;
  source_type: 'MASTER_VAULT' | 'USER_UPLOADED_BOOK';
  total_days: 30;
  coverImage: string;
  completedDays: number[];
  keys: WisdomKeyItem[];
  scrollVaultSyncedAt: string;
  updatedAtIso?: string;
}

export interface ArchiveEntry {
  id: string;
  deckId: string;
  bookTitle: string;
  bookTitleJa: string;
  author: string;
  day: number;
  arc_phase: ArcPhase;
  chapter_ref: string;
  key_title_en: string;
  key_title_ja: string;
  insight_en: string;
  insight_ja: string;
  action_prompt_en: string;
  action_prompt_ja: string;
  topic_en: string;
  topic_ja: string;
  archivedDate: string; // YYYY-MM-DD in device timezone
  timezone: string;
  reflectionNote: string;
  tags: string[];
  scrollVaultStatus: 'local' | 'queued' | 'synced';
  scrollVaultRecordId: string;
  updatedAtIso?: string;
}

export interface UserPreferences {
  displayName: string;
  theme: ThemeMode;
  dateFormat: DateFormatMode;
  bilingualLayout: BilingualLayoutMode;
  fontSize: FontSizeMode;
  highContrast: boolean;
  reducedMotion: boolean;
  activeDeckId: string;
  activeDay: number;
  scrollVaultAutoSync: boolean;
}

export interface ActiveTrioSlots {
  morning: string;
  afternoon: string;
  evening: string;
}

export interface DailyScheduleTimes {
  morning: string;
  afternoon: string;
  evening: string;
}

export interface GrowthPlanProfile {
  completedQuiz: boolean;
  insightFocus: string; // e.g. 'Cognitive Clarity & Biases', 'First Principles & Wealth', 'Focused Deep Work'
  responsibilityFocus: string; // e.g. 'Systems & Execution', 'Capital & Leverage', 'Leadership & Moats'
  maturityFocus: string; // e.g. 'Spiritual & Source Alignment', 'Stoic Inner Calm', 'Generosity & Legacy'
  dailyMinutes: 5 | 10 | 15;
}

export interface TrioHarvestState {
  activeTrio: ActiveTrioSlots;
  scheduleTimes: DailyScheduleTimes;
  appliedDrops: Record<string, boolean>; // key: `${day}_${slot}`
  maturedFruits: Record<number, boolean>; // key: fruitId 1..12
  dailyReflections: Record<number, string>; // key: day 1..30
  selectedFruitId: number;
  selectedWeek: 1 | 2 | 3 | 4 | 'all';
  growthPlan: GrowthPlanProfile;
}

export interface DailyReminderSettings {
  enabled: boolean;
  time: string; // Primary morning HH:MM
  afternoonTime: string; // 13:00 default
  eveningTime: string; // 20:00 default
  whatsappNumber: string;
  lastNotifiedDate: string;
  lastNotifiedSlot?: string;
}

export interface ScrollVaultStatusResponse {
  targetHost: string;
  targetUrl: string;
  rootReachable: boolean;
  httpStatus: number;
  latencyMs: number;
  checkedAt: string;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  displayName: 'Steward',
  theme: 'dark',
  dateFormat: 'en-US',
  bilingualLayout: 'en-primary',
  fontSize: 'standard',
  highContrast: false,
  reducedMotion: false,
  activeDeckId: 'wk_000_not_so_smart',
  activeDay: 1,
  scrollVaultAutoSync: false,
};

export const DEFAULT_REMINDER_SETTINGS: DailyReminderSettings = {
  enabled: false,
  time: '08:00',
  afternoonTime: '13:00',
  eveningTime: '20:00',
  whatsappNumber: '',
  lastNotifiedDate: '',
};

export const DEFAULT_TRIO_HARVEST_STATE: TrioHarvestState = {
  activeTrio: {
    morning: 'wk_000_not_so_smart',
    afternoon: 'wk_011_principles',
    evening: 'wk_021_tree_of_life',
  },
  scheduleTimes: {
    morning: '08:00',
    afternoon: '13:00',
    evening: '20:00',
  },
  appliedDrops: {},
  maturedFruits: {},
  dailyReflections: {},
  selectedFruitId: 1,
  selectedWeek: 1,
  growthPlan: {
    completedQuiz: false,
    insightFocus: 'Cognitive Clarity & Bias Removal',
    responsibilityFocus: 'Systems, Discipline & Resource Mastery',
    maturityFocus: 'Sovereign Source, Stillness & Wholeness',
    dailyMinutes: 5,
  },
};
