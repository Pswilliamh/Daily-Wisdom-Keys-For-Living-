import type {
  ArchiveEntry,
  TrioHarvestState,
  UserPreferences,
  WisdomDeck,
} from '../types/wisdom';
import {
  DEFAULT_PREFERENCES,
  DEFAULT_TRIO_HARVEST_STATE,
} from '../types/wisdom';

const PREFIX = 'wisdom_keys_v2_';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadCachedPreferences(scope = 'guest'): UserPreferences {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}prefs_${scope}`);
    return { ...DEFAULT_PREFERENCES, ...safeParse<Partial<UserPreferences>>(raw, {}) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function saveCachedPreferences(prefs: UserPreferences, scope = 'guest'): void {
  try {
    window.localStorage.setItem(`${PREFIX}prefs_${scope}`, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCachedDecks(scope = 'guest'): WisdomDeck[] | null {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}decks_${scope}`);
    const parsed = safeParse<WisdomDeck[] | null>(raw, null);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveCachedDecks(decks: WisdomDeck[], scope = 'guest'): void {
  try {
    window.localStorage.setItem(`${PREFIX}decks_${scope}`, JSON.stringify(decks));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCachedArchive(scope = 'guest'): ArchiveEntry[] {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}archive_${scope}`);
    const parsed = safeParse<ArchiveEntry[]>(raw, []);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCachedArchive(entries: ArchiveEntry[], scope = 'guest'): void {
  try {
    window.localStorage.setItem(`${PREFIX}archive_${scope}`, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadOfflineSyncQueue(scope = 'guest'): string[] {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}sv_queue_${scope}`);
    const parsed = safeParse<string[]>(raw, []);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOfflineSyncQueue(ids: string[], scope = 'guest'): void {
  try {
    window.localStorage.setItem(
      `${PREFIX}sv_queue_${scope}`,
      JSON.stringify(Array.from(new Set(ids)))
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCachedTrioHarvestState(scope = 'guest'): TrioHarvestState {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}trio_harvest_${scope}`);
    const parsed = safeParse<Partial<TrioHarvestState>>(raw, {});
    return {
      ...DEFAULT_TRIO_HARVEST_STATE,
      ...parsed,
      activeTrio: {
        ...DEFAULT_TRIO_HARVEST_STATE.activeTrio,
        ...(parsed.activeTrio || {}),
      },
      scheduleTimes: {
        ...DEFAULT_TRIO_HARVEST_STATE.scheduleTimes,
        ...(parsed.scheduleTimes || {}),
      },
      growthPlan: {
        ...DEFAULT_TRIO_HARVEST_STATE.growthPlan,
        ...(parsed.growthPlan || {}),
      },
      appliedDrops: parsed.appliedDrops || {},
      maturedFruits: parsed.maturedFruits || {},
      dailyReflections: parsed.dailyReflections || {},
      spiritualModeEnabled: Boolean(parsed.spiritualModeEnabled ?? false),
      appliedSpiritualVerses: parsed.appliedSpiritualVerses || {},
      kidsActiveDay:
        typeof parsed.kidsActiveDay === 'number' &&
        parsed.kidsActiveDay >= 1 &&
        parsed.kidsActiveDay <= 30
          ? parsed.kidsActiveDay
          : 1,
      kidsCompletedDays: Array.isArray(parsed.kidsCompletedDays)
        ? parsed.kidsCompletedDays
        : [],
      kidsSpiritualEnabled: Boolean(parsed.kidsSpiritualEnabled ?? false),
    };
  } catch {
    return DEFAULT_TRIO_HARVEST_STATE;
  }
}

export function saveCachedTrioHarvestState(
  state: TrioHarvestState,
  scope = 'guest'
): void {
  try {
    window.localStorage.setItem(
      `${PREFIX}trio_harvest_${scope}`,
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}
