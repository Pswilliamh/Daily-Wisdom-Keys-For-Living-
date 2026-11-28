import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Bell,
  Mic,
  MicOff,
  Moon,
  SlidersHorizontal,
  Sun,
  WifiOff,
} from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import {
  createArchiveEntryCloud,
  createDeckCloud,
  deleteArchiveEntryCloud,
  ensureUserProfile,
  saveUserPreferencesCloud,
  subscribeUserArchive,
  subscribeUserDecks,
  subscribeUserPreferences,
  updateArchiveReflectionCloud,
  updateArchiveScrollVaultStatusCloud,
  updateDeckProgressCloud,
} from './lib/cloudStore';
import {
  formatLocalizedDate,
  formatLocalizedTime,
  getTodayIsoDateInTimeZone,
  useSyncedClock,
} from './lib/dateLocale';
import {
  loadCachedArchive,
  loadCachedDecks,
  loadCachedPreferences,
  loadCachedTrioHarvestState,
  loadOfflineSyncQueue,
  saveCachedArchive,
  saveCachedDecks,
  saveCachedPreferences,
  saveCachedTrioHarvestState,
  saveOfflineSyncQueue,
} from './lib/offlineStorage';
import {
  dispatchWisdomNotification,
  getNotificationPermissionState,
  loadReminderSettings,
  requestBrowserNotificationPermission,
  saveReminderSettings,
} from './lib/notifications';
import {
  COVER_CUSTOM_MANUSCRIPT_IMAGE,
  MASTER_VAULT_DECKS,
} from './data/masterVaultDecks';
import { getFruitForDayAndSlot, TWELVE_FRUITS } from './data/twelveFruits';
import type {
  ActiveTab,
  ActiveTrioSlots,
  ArchiveEntry,
  DailyReminderSettings,
  DailyScheduleTimes,
  DailySlot,
  DateFormatMode,
  GrowthPlanProfile,
  TrioHarvestState,
  UserPreferences,
  WisdomDeck,
  WisdomKeyItem,
} from './types/wisdom';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useVoiceCommands } from './hooks/useVoiceCommands';
import { StartHereRoadmap } from './components/StartHereRoadmap';
import { BookLibraryView } from './components/BookLibraryView';
import { DailyReaderView } from './components/DailyReaderView';
import { BanquetTableView } from './components/BanquetTableView';
import { ConduitObservatoryView } from './components/ConduitObservatoryView';
import { ArchiveLibraryView } from './components/ArchiveLibraryView';
import { ScrollVaultSyncView } from './components/ScrollVaultSyncView';
import { AccessibilityVoiceDrawer } from './components/AccessibilityVoiceDrawer';
import { PWAInstallButton } from './components/PWAInstallButton';

const DATE_CYCLE: DateFormatMode[] = ['en-US', 'iso', 'ja-JP', 'ja-Era'];

const DATE_MODE_LABELS: Record<DateFormatMode, string> = {
  'en-US': 'US',
  iso: 'ISO',
  'ja-JP': 'JP',
  'ja-Era': 'Era',
};

function mergeWithMasterVault(savedDecks: WisdomDeck[] | null): WisdomDeck[] {
  if (!savedDecks || savedDecks.length === 0) {
    return MASTER_VAULT_DECKS;
  }
  const byId = new Map<string, WisdomDeck>();
  savedDecks.forEach((d) => byId.set(d.id, d));

  const customDecks = savedDecks.filter(
    (d) => !MASTER_VAULT_DECKS.some((mv) => mv.id === d.id)
  );
  const mergedMaster = MASTER_VAULT_DECKS.map((mv) => {
    const existing = byId.get(mv.id);
    if (!existing) return mv;
    return {
      ...mv,
      completedDays: existing.completedDays,
      scrollVaultSyncedAt: existing.scrollVaultSyncedAt || mv.scrollVaultSyncedAt,
      updatedAtIso: existing.updatedAtIso,
    };
  });

  return [...customDecks, ...mergedMaster];
}

export default function App() {
  const isOnline = useOnlineStatus();
  const { now, timeZone } = useSyncedClock();

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [cloudReady, setCloudReady] = useState(false);

  const storageScope = user?.uid ?? 'guest';

  const [activeTab, setActiveTab] = useState<ActiveTab>('start');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [prefs, setPrefs] = useState<UserPreferences>(() => loadCachedPreferences('guest'));
  const [decks, setDecks] = useState<WisdomDeck[]>(() =>
    mergeWithMasterVault(loadCachedDecks('guest'))
  );
  const [trioState, setTrioState] = useState<TrioHarvestState>(() =>
    loadCachedTrioHarvestState('guest')
  );
  const [archiveEntries, setArchiveEntries] = useState<ArchiveEntry[]>(() =>
    loadCachedArchive('guest')
  );
  const [queuedIds, setQueuedIds] = useState<string[]>(() => loadOfflineSyncQueue('guest'));

  const [reminderSettings, setReminderSettings] = useState<DailyReminderSettings>(() =>
    loadReminderSettings()
  );
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => getNotificationPermissionState());

  const [isDistilling, setIsDistilling] = useState(false);
  const [distillError, setDistillError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const remoteDeckIdsRef = useRef<Set<string>>(new Set());
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 4400);
  }, []);

  // Apply theme & accessibility attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = prefs.theme === 'dark' || (prefs.theme === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-font-size', prefs.fontSize);
    root.setAttribute('data-high-contrast', String(prefs.highContrast));
    root.setAttribute('data-reduced-motion', String(prefs.reducedMotion));

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#060B19' : '#FBF9F5');
    }
  }, [prefs.theme, prefs.fontSize, prefs.highContrast, prefs.reducedMotion]);

  // Persist local offline caches
  useEffect(() => {
    saveCachedPreferences(prefs, storageScope);
  }, [prefs, storageScope]);

  useEffect(() => {
    saveCachedDecks(decks, storageScope);
  }, [decks, storageScope]);

  useEffect(() => {
    saveCachedTrioHarvestState(trioState, storageScope);
  }, [trioState, storageScope]);

  useEffect(() => {
    saveCachedArchive(archiveEntries, storageScope);
  }, [archiveEntries, storageScope]);

  useEffect(() => {
    saveOfflineSyncQueue(queuedIds, storageScope);
  }, [queuedIds, storageScope]);

  useEffect(() => {
    saveReminderSettings(reminderSettings);
  }, [reminderSettings]);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      remoteDeckIdsRef.current = new Set();

      if (!firebaseUser) {
        setCloudReady(false);
        setPrefs(loadCachedPreferences('guest'));
        setDecks(mergeWithMasterVault(loadCachedDecks('guest')));
        setTrioState(loadCachedTrioHarvestState('guest'));
        setArchiveEntries(loadCachedArchive('guest'));
        setQueuedIds(loadOfflineSyncQueue('guest'));
      }
    });
    return () => unsub();
  }, []);

  // Firestore real-time cloud sync when authenticated
  useEffect(() => {
    if (!authReady || !user) return;

    let cancelled = false;
    let unsubPrefs: (() => void) | null = null;
    let unsubDecks: (() => void) | null = null;
    let unsubArchive: (() => void) | null = null;

    const cachedLocalPrefs = loadCachedPreferences(user.uid);
    setPrefs({
      ...cachedLocalPrefs,
      displayName: user.displayName || cachedLocalPrefs.displayName,
    });
    setDecks(mergeWithMasterVault(loadCachedDecks(user.uid)));
    setTrioState(loadCachedTrioHarvestState(user.uid));
    setArchiveEntries(loadCachedArchive(user.uid));
    setQueuedIds(loadOfflineSyncQueue(user.uid));

    async function initCloudSync() {
      if (!user) return;
      try {
        const merged = await ensureUserProfile(user.uid, {
          ...cachedLocalPrefs,
          displayName: user.displayName || cachedLocalPrefs.displayName,
        });
        if (cancelled) return;
        setPrefs(merged);
        setCloudReady(true);

        unsubPrefs = subscribeUserPreferences(user.uid, (remotePrefs) => {
          setPrefs(remotePrefs);
        });

        unsubDecks = subscribeUserDecks(user.uid, (remoteDecks) => {
          remoteDeckIdsRef.current = new Set(remoteDecks.map((d) => d.id));
          setDecks(mergeWithMasterVault(remoteDecks));
        });

        unsubArchive = subscribeUserArchive(user.uid, (remoteEntries) => {
          setArchiveEntries(remoteEntries);
        });
      } catch (err) {
        if (!cancelled) {
          setAuthError(
            err instanceof Error ? err.message : 'Unable to synchronize with Cloud Firestore.'
          );
        }
      }
    }

    void initCloudSync();

    return () => {
      cancelled = true;
      unsubPrefs?.();
      unsubDecks?.();
      unsubArchive?.();
    };
  }, [authReady, user]);

  const activeDeck = useMemo(() => {
    return (
      decks.find((d) => d.id === trioState.activeTrio.morning) ||
      decks.find((d) => d.id === prefs.activeDeckId) ||
      decks[0] ||
      MASTER_VAULT_DECKS[0]
    );
  }, [decks, prefs.activeDeckId, trioState.activeTrio.morning]);

  const activeDay = Math.min(30, Math.max(1, prefs.activeDay || 1));

  const currentKeyItem = useMemo(
    () => activeDeck.keys.find((k) => k.day === activeDay) || activeDeck.keys[0],
    [activeDeck, activeDay]
  );

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPrefs((prev) => {
        const next = { ...prev, ...patch };
        if (user && cloudReady) {
          void saveUserPreferencesCloud(user.uid, next).catch(() => {
            // Firestore offline cache handles pending writes
          });
        }
        return next;
      });
    },
    [user, cloudReady]
  );

  const updateTrioSlots = useCallback(
    (patch: Partial<ActiveTrioSlots>) => {
      setTrioState((prev) => {
        const nextSlots = { ...prev.activeTrio, ...patch };
        return {
          ...prev,
          activeTrio: nextSlots,
        };
      });
      if (patch.morning) {
        updatePreferences({ activeDeckId: patch.morning });
      }
      showToast('Updated your Active 3-Book Monthly Trio.');
    },
    [showToast, updatePreferences]
  );

  const updateScheduleTimes = useCallback((patch: Partial<DailyScheduleTimes>) => {
    setTrioState((prev) => ({
      ...prev,
      scheduleTimes: { ...prev.scheduleTimes, ...patch },
    }));
  }, []);

  const handleApplyGrowthPlan = useCallback(
    (plan: GrowthPlanProfile, slots: ActiveTrioSlots) => {
      setTrioState((prev) => ({
        ...prev,
        activeTrio: slots,
        growthPlan: plan,
      }));
      updatePreferences({ activeDeckId: slots.morning });
      setActiveTab('reader');
      showToast(
        `Activated your Personal Growth Plan (${plan.dailyMinutes} min/day) — Today’s 3 Fruit Cue Cards are ready.`
      );
    },
    [showToast, updatePreferences]
  );

  const handleAutoRotateTrio = useCallback(() => {
    const morningPool = decks.filter((d) => d.track === 'MORNING');
    const afternoonPool = decks.filter((d) => d.track === 'AFTERNOON');
    const eveningPool = decks.filter((d) => d.track === 'EVENING');

    setTrioState((prev) => {
      const mIdx = Math.max(
        0,
        morningPool.findIndex((d) => d.id === prev.activeTrio.morning)
      );
      const aIdx = Math.max(
        0,
        afternoonPool.findIndex((d) => d.id === prev.activeTrio.afternoon)
      );
      const eIdx = Math.max(
        0,
        eveningPool.findIndex((d) => d.id === prev.activeTrio.evening)
      );

      const nextMorning =
        morningPool[(mIdx + 1) % Math.max(1, morningPool.length)]?.id ||
        prev.activeTrio.morning;
      const nextAfternoon =
        afternoonPool[(aIdx + 1) % Math.max(1, afternoonPool.length)]?.id ||
        prev.activeTrio.afternoon;
      const nextEvening =
        eveningPool[(eIdx + 1) % Math.max(1, eveningPool.length)]?.id ||
        prev.activeTrio.evening;

      return {
        ...prev,
        activeTrio: {
          morning: nextMorning,
          afternoon: nextAfternoon,
          evening: nextEvening,
        },
      };
    });
    showToast('Rotated to the next 3 books across Insight, Responsibility & Maturity.');
  }, [decks, showToast]);

  const handleToggleComplete = useCallback(
    (deckId: string, day: number) => {
      setDecks((prev) =>
        prev.map((d) => {
          if (d.id !== deckId) return d;
          const exists = d.completedDays.includes(day);
          const nextDays = exists
            ? d.completedDays.filter((n) => n !== day)
            : [...d.completedDays, day].sort((a, b) => a - b);
          const updatedDeck = { ...d, completedDays: nextDays };

          if (user && cloudReady) {
            if (remoteDeckIdsRef.current.has(deckId)) {
              void updateDeckProgressCloud(user.uid, deckId, nextDays).catch(() => {});
            } else {
              void createDeckCloud(user.uid, updatedDeck).catch(() => {});
            }
          }
          return updatedDeck;
        })
      );
    },
    [user, cloudReady]
  );

  const handleToggleDropComplete = useCallback(
    (day: number, slot: DailySlot, deckId: string) => {
      const dropKey = `${day}_${slot}`;
      const fruit = getFruitForDayAndSlot(day, slot);
      setTrioState((prev) => {
        const nextVal = !prev.appliedDrops[dropKey];
        const nextMap = { ...prev.appliedDrops };
        const nextFruits = { ...prev.maturedFruits };
        if (nextVal) {
          nextMap[dropKey] = true;
          nextFruits[fruit.id] = true;
        } else {
          delete nextMap[dropKey];
        }
        return {
          ...prev,
          appliedDrops: nextMap,
          maturedFruits: nextFruits,
        };
      });
      handleToggleComplete(deckId, day);
      showToast(`Fruit #${fruit.id} (${fruit.shortName} · ${fruit.dimension}) marked applied.`);
    },
    [handleToggleComplete, showToast]
  );

  const handleToggleFruitMatured = useCallback(
    (fruitId: number) => {
      const fruit = TWELVE_FRUITS.find((f) => f.id === fruitId) || TWELVE_FRUITS[0];
      setTrioState((prev) => {
        const nextVal = !prev.maturedFruits[fruitId];
        return {
          ...prev,
          maturedFruits: {
            ...prev.maturedFruits,
            [fruitId]: nextVal,
          },
        };
      });
      showToast(`Updated Fruit #${fruit.id} (${fruit.shortName}) maturity status.`);
    },
    [showToast]
  );

  const handleSaveStewardshipNote = useCallback(
    (day: number, note: string) => {
      setTrioState((prev) => ({
        ...prev,
        dailyReflections: {
          ...prev.dailyReflections,
          [day]: note,
        },
      }));
      showToast(`Saved Day ${day} Evening Stewardship synthesis note.`);
    },
    [showToast]
  );

  const updateReminderSettings = useCallback((patch: Partial<DailyReminderSettings>) => {
    setReminderSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleEnableNotifications = useCallback(async () => {
    const perm = await requestBrowserNotificationPermission();
    setNotificationPermission(perm);

    if (perm === 'granted') {
      setReminderSettings((prev) => ({ ...prev, enabled: true }));
      if (currentKeyItem) {
        await dispatchWisdomNotification(activeDeck, currentKeyItem, 'morning');
      }
      showToast(
        `3-Drop notifications enabled (${trioState.scheduleTimes.morning} · ${trioState.scheduleTimes.afternoon} · ${trioState.scheduleTimes.evening}). Sent a preview alert now.`
      );
    } else if (perm === 'denied') {
      showToast(
        'Browser notifications are blocked in site settings. You can still use the 3-Drop Phone Calendar Alert (.ics) or WhatsApp.'
      );
    } else if (perm === 'unsupported') {
      showToast(
        'This browser does not support web notifications. Use Add 3 Daily Drops to Calendar (.ics) or WhatsApp instead.'
      );
    }
  }, [activeDeck, currentKeyItem, showToast, trioState.scheduleTimes]);

  const handleSendTestNotification = useCallback(async () => {
    let perm = getNotificationPermissionState();
    if (perm === 'default') {
      perm = await requestBrowserNotificationPermission();
      setNotificationPermission(perm);
    }
    if (perm !== 'granted') {
      showToast(
        'Allow browser notifications first, or use the Phone Calendar Alert (.ics) or WhatsApp button.'
      );
      return;
    }
    if (!currentKeyItem) return;
    const fruit = getFruitForDayAndSlot(activeDay, 'morning');
    const sent = await dispatchWisdomNotification(activeDeck, currentKeyItem, 'morning');
    showToast(
      sent
        ? `Sent Fruit #${fruit.id} (${fruit.shortName}) notification preview to your device.`
        : 'Could not display notification in this window. Try installing the app or using Calendar Alert.'
    );
  }, [activeDay, activeDeck, currentKeyItem, showToast]);

  // Scheduled daily browser notification check
  useEffect(() => {
    if (!reminderSettings.enabled || notificationPermission !== 'granted') return;

    const checkSchedule = () => {
      const current = new Date();
      const hh = String(current.getHours()).padStart(2, '0');
      const mm = String(current.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const todayIso = getTodayIsoDateInTimeZone(timeZone, current);

      if (
        currentHHMM >= reminderSettings.time &&
        reminderSettings.lastNotifiedDate !== todayIso &&
        currentKeyItem
      ) {
        void dispatchWisdomNotification(activeDeck, currentKeyItem, 'morning').then((sent) => {
          if (sent) {
            setReminderSettings((prev) => ({ ...prev, lastNotifiedDate: todayIso }));
          }
        });
      }
    };

    checkSchedule();
    const interval = window.setInterval(checkSchedule, 30_000);
    return () => window.clearInterval(interval);
  }, [
    activeDeck,
    currentKeyItem,
    notificationPermission,
    reminderSettings.enabled,
    reminderSettings.lastNotifiedDate,
    reminderSettings.time,
    timeZone,
  ]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast(
        'Signed in with Google. Your 30-day progress and saved ledger now sync across devices.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In was cancelled.';
      setAuthError(msg);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setDrawerOpen(false);
      showToast('Signed out. You can continue reading offline on this device.');
    } catch {
      // ignore
    }
  };

  const markEntriesTransferredToScrollVault = useCallback(
    (entryIds: string[]) => {
      if (entryIds.length === 0) return;
      const targetIds = new Set(entryIds);
      const transferId = `sv_${Date.now()}`;
      setQueuedIds((prev) => prev.filter((id) => !targetIds.has(id)));
      setArchiveEntries((prev) =>
        prev.map((e) =>
          targetIds.has(e.id)
            ? {
                ...e,
                scrollVaultStatus: 'synced',
                scrollVaultRecordId: transferId,
              }
            : e
        )
      );
      if (user && cloudReady) {
        entryIds.forEach((id) => {
          void updateArchiveScrollVaultStatusCloud(user.uid, id, 'synced', transferId).catch(
            () => {}
          );
        });
      }
      showToast(`Prepared ${entryIds.length} key(s) for ScrollVault.`);
    },
    [cloudReady, showToast, user]
  );

  const copySingleEntryForScrollVault = useCallback(
    async (entry: ArchiveEntry) => {
      const formatted = [
        `## Day ${String(entry.day).padStart(2, '0')} — ${entry.key_title_en}`,
        `Book: ${entry.bookTitle} — ${entry.author}`,
        `Topic: ${entry.topic_en} | Date: ${entry.archivedDate}`,
        '',
        entry.insight_en,
        '',
        `Today's Practice: ${entry.action_prompt_en}`,
        ...(entry.reflectionNote ? ['', `Personal Note: ${entry.reflectionNote}`] : []),
      ].join('\n');

      try {
        await navigator.clipboard.writeText(formatted);
      } catch {
        // Clipboard may be restricted in some frames; still mark transfer state
      }
      markEntriesTransferredToScrollVault([entry.id]);
    },
    [markEntriesTransferredToScrollVault]
  );

  const handleArchiveKey = useCallback(
    (deck: WisdomDeck, keyItem: WisdomKeyItem, reflectionNote: string, tags: string[]) => {
      const entryId = `${deck.id}_day_${String(keyItem.day).padStart(2, '0')}`;
      const existing = archiveEntries.find((e) => e.id === entryId);
      const todayIso = getTodayIsoDateInTimeZone(timeZone, new Date());

      const nextEntry: ArchiveEntry = {
        id: entryId,
        deckId: deck.id,
        bookTitle: deck.title,
        bookTitleJa: deck.title_ja,
        author: deck.author,
        day: keyItem.day,
        arc_phase: keyItem.arc_phase,
        chapter_ref: keyItem.chapter_ref,
        key_title_en: keyItem.key_title_en,
        key_title_ja: keyItem.key_title_ja,
        insight_en: keyItem.insight_en,
        insight_ja: keyItem.insight_ja,
        action_prompt_en: keyItem.action_prompt_en,
        action_prompt_ja: keyItem.action_prompt_ja,
        topic_en: keyItem.topic_en,
        topic_ja: keyItem.topic_ja,
        archivedDate: existing?.archivedDate || todayIso,
        timezone: timeZone,
        reflectionNote,
        tags: tags.length > 0 ? tags : [keyItem.topic_en],
        scrollVaultStatus: existing?.scrollVaultStatus || 'local',
        scrollVaultRecordId: existing?.scrollVaultRecordId || '',
      };

      setArchiveEntries((prev) => {
        const rest = prev.filter((e) => e.id !== entryId);
        return [nextEntry, ...rest].sort(
          (a, b) => b.archivedDate.localeCompare(a.archivedDate) || b.day - a.day
        );
      });

      if (user && cloudReady) {
        if (existing) {
          void updateArchiveReflectionCloud(user.uid, entryId, reflectionNote, nextEntry.tags).catch(
            () => {}
          );
        } else {
          void createArchiveEntryCloud(user.uid, nextEntry).catch(() => {});
        }
      }

      showToast(`Saved "${keyItem.key_title_en}" to your Personal Ledger.`);
    },
    [archiveEntries, cloudReady, showToast, timeZone, user]
  );

  const handleSaveFruitToLedgerById = useCallback(
    (fruitId: number) => {
      const fruit = TWELVE_FRUITS.find((f) => f.id === fruitId) || TWELVE_FRUITS[0];
      const entryId = `fruit_${String(fruit.id).padStart(2, '0')}_${fruit.shortName.toLowerCase()}`;
      const existing = archiveEntries.find((e) => e.id === entryId);
      const todayIso = getTodayIsoDateInTimeZone(timeZone, new Date());

      const fruitEntry: ArchiveEntry = {
        id: entryId,
        deckId: 'tree_of_life_banquet',
        bookTitle: `Tree of Life · Week ${fruit.week} Harvest`,
        bookTitleJa: `生命の樹 · 第${fruit.week}週の果実`,
        author: `${fruit.scriptureRef} & ${fruit.historicalRef}`,
        day: Math.min(30, Math.max(1, fruit.id * 2)),
        arc_phase: 'Fruit',
        chapter_ref: `Fruit #${fruit.id} of 12 · ${fruit.botanicalName}`,
        key_title_en: `${fruit.name} (Area of ${fruit.dimension})`,
        key_title_ja: `${fruit.name} (${fruit.dimension})`,
        insight_en: `${fruit.builderQuote} (${fruit.builderAuthor}) | Scripture Headwater (${fruit.scriptureRef}): ${fruit.scriptureText} | Historical Precedent (${fruit.historicalRef}): ${fruit.historicalNote}`,
        insight_ja: `${fruit.builderQuote} | ${fruit.scriptureRef}: ${fruit.scriptureText}`,
        action_prompt_en: fruit.bearFruit,
        action_prompt_ja: fruit.bearFruit,
        topic_en: `${fruit.shortName} · ${fruit.dimension}`,
        topic_ja: fruit.shortName,
        archivedDate: existing?.archivedDate || todayIso,
        timezone: timeZone,
        reflectionNote:
          existing?.reflectionNote || `Cultivating Area of ${fruit.dimension}: ${fruit.focus}`,
        tags: [fruit.shortName, fruit.dimension, `Week ${fruit.week}`, 'Tree of Life'],
        scrollVaultStatus: existing?.scrollVaultStatus || 'local',
        scrollVaultRecordId: existing?.scrollVaultRecordId || '',
      };

      setArchiveEntries((prev) => {
        const rest = prev.filter((e) => e.id !== entryId);
        return [fruitEntry, ...rest];
      });

      if (user && cloudReady && !existing) {
        void createArchiveEntryCloud(user.uid, fruitEntry).catch(() => {});
      }

      showToast(
        `Saved Fruit #${fruit.id} (${fruit.shortName} · Area of ${fruit.dimension}) to your Ledger & ScrollVault queue.`
      );
    },
    [archiveEntries, cloudReady, showToast, timeZone, user]
  );

  const handleUpdateArchiveNote = useCallback(
    (entryId: string, reflectionNote: string, tags: string[]) => {
      setArchiveEntries((prev) =>
        prev.map((e) => (e.id === entryId ? { ...e, reflectionNote, tags } : e))
      );
      if (user && cloudReady) {
        void updateArchiveReflectionCloud(user.uid, entryId, reflectionNote, tags).catch(() => {});
      }
      showToast('Updated your personal reflection note.');
    },
    [cloudReady, showToast, user]
  );

  const handleDeleteArchiveEntry = useCallback(
    (entryId: string) => {
      setArchiveEntries((prev) => prev.filter((e) => e.id !== entryId));
      setQueuedIds((prev) => prev.filter((id) => id !== entryId));
      if (user && cloudReady) {
        void deleteArchiveEntryCloud(user.uid, entryId).catch(() => {});
      }
      showToast('Removed entry from Ledger.');
    },
    [cloudReady, showToast, user]
  );

  const handleDistillSubmit = useCallback(
    async (payload: {
      title: string;
      author: string;
      category: string;
      sourceType: 'MASTER_VAULT' | 'USER_UPLOADED_BOOK';
      sourceText: string;
    }): Promise<WisdomDeck | null> => {
      setIsDistilling(true);
      setDistillError(null);
      try {
        const bookId = `book_${Date.now()}`;
        const res = await fetch('/api/distill', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, bookId }),
        });

        const data = (await res.json()) as Partial<WisdomDeck> & { error?: string };
        if (!res.ok || !Array.isArray(data.keys) || data.keys.length !== 30) {
          throw new Error(data.error || 'Could not produce 30 sequential daily keys.');
        }

        const newDeck: WisdomDeck = {
          id: data.book_id || bookId,
          book_id: data.book_id || bookId,
          title: data.title || payload.title,
          title_ja: data.title_ja || payload.title,
          author: data.author || payload.author,
          author_ja: data.author_ja || payload.author,
          category: data.category || payload.category,
          category_ja: data.category_ja || payload.category,
          source_type: payload.sourceType,
          track: 'MORNING',
          total_days: 30,
          coverImage: COVER_CUSTOM_MANUSCRIPT_IMAGE,
          completedDays: [],
          keys: data.keys,
          scrollVaultSyncedAt: '',
        };

        setDecks((prev) => [newDeck, ...prev]);
        updateTrioSlots({ morning: newDeck.id });
        updatePreferences({ activeDeckId: newDeck.id, activeDay: 1 });
        setActiveTab('reader');

        if (user && cloudReady) {
          void createDeckCloud(user.uid, newDeck).catch(() => {});
        }

        showToast(`Created a 30-day Wisdom Keys deck for "${newDeck.title}".`);
        return newDeck;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Distillation failed.';
        setDistillError(msg);
        return null;
      } finally {
        setIsDistilling(false);
      }
    },
    [cloudReady, showToast, updatePreferences, updateTrioSlots, user]
  );

  // Voice commands wiring
  const voice = useVoiceCommands({
    onNextDay: () => updatePreferences({ activeDay: Math.min(30, activeDay + 1) }),
    onPrevDay: () => updatePreferences({ activeDay: Math.max(1, activeDay - 1) }),
    onJumpToDay: (d) => updatePreferences({ activeDay: d }),
    onSwitchTab: (t) => setActiveTab(t),
    onSetTheme: (mode) => updatePreferences({ theme: mode }),
    onToggleComplete: () =>
      handleToggleDropComplete(activeDay, 'morning', trioState.activeTrio.morning),
    onArchiveCurrent: () => {
      if (currentKeyItem) {
        handleArchiveKey(activeDeck, currentKeyItem, '', [currentKeyItem.topic_en]);
      }
    },
    onReadAloud: () => {
      if (!currentKeyItem) return;
      const fruit = getFruitForDayAndSlot(activeDay, 'morning');
      voice.speakText(
        `Day ${currentKeyItem.day}. Fruit ${fruit.id} of 12: ${fruit.name}, Area of ${fruit.dimension}. ${currentKeyItem.key_title_en}. ${currentKeyItem.insight_en}. Bear fruit today: ${currentKeyItem.action_prompt_en}`,
        'en-US'
      );
    },
    onStopReading: () => voice.stopSpeaking(),
    onSyncNow: () => setActiveTab('scrollvault'),
  });

  // Keyboard shortcuts for Reader navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (activeTab === 'reader') {
        if (e.key === 'ArrowRight') {
          updatePreferences({ activeDay: Math.min(30, activeDay + 1) });
        } else if (e.key === 'ArrowLeft') {
          updatePreferences({ activeDay: Math.max(1, activeDay - 1) });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDay, activeTab, updatePreferences]);

  const cycleDateFormat = () => {
    const idx = DATE_CYCLE.indexOf(prefs.dateFormat);
    const next = DATE_CYCLE[(idx + 1) % DATE_CYCLE.length];
    updatePreferences({ dateFormat: next });
  };

  const toggleDarkLight = () => {
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    updatePreferences({ theme: isCurrentlyDark ? 'light' : 'dark' });
  };

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'start', label: 'Start Here' },
    { id: 'reader', label: 'Today’s 3 Drops' },
    { id: 'banquet', label: '12 Fruits' },
    { id: 'observatory', label: '3D Tree' },
    { id: 'books', label: `Book Vault (${decks.length})` },
    { id: 'archive', label: `Ledger (${archiveEntries.length})` },
    { id: 'scrollvault', label: 'ScrollVault' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-[#060B19] text-[#1C1917] dark:text-[#F4F7FB]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#1C1917] focus:text-[#FBF9F5]"
      >
        Skip to content
      </a>

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 dark:bg-[#0A1128]/95 backdrop-blur-sm border-b border-[#E5DFD5] dark:border-[#1E2E54]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('start')}
            className="text-xl font-serif font-semibold tracking-tight text-[#1C1917] dark:text-[#F4F7FB] whitespace-nowrap shrink-0"
          >
            Wisdom Keys
          </button>

          {/* Zone 2: Single-Line Text Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 text-xs font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-[#9A3412] dark:border-[#F5C542] text-[#1C1917] dark:text-[#F4F7FB]'
                      : 'border-transparent text-[#57534E] dark:text-[#98A8C8] hover:text-[#1C1917] dark:hover:text-[#F4F7FB]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 max-w-[180px] truncate"
              >
                {user.displayName || user.email || 'Account'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Sign in with Google
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Operational Utility Ribbon */}
      <div className="border-b border-[#E5DFD5] dark:border-[#1E2E54] bg-[#F5F1EA] dark:bg-[#0A1128]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Localized Date & Auto-Synced Device Time Zone */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#57534E] dark:text-[#98A8C8]">
            <span className="font-mono tabular-nums text-[#1C1917] dark:text-[#F4F7FB]">
              {formatLocalizedDate(now, prefs.dateFormat, timeZone)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatLocalizedTime(now, timeZone)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{timeZone}</span>
            <button
              type="button"
              onClick={cycleDateFormat}
              className="ml-1 underline text-[#9A3412] dark:text-[#F5C542] hover:opacity-80 whitespace-nowrap"
              title="Switch localized date format"
            >
              Date: {DATE_MODE_LABELS[prefs.dateFormat]}
            </button>
          </div>

          {/* Workspace Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('start')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#D6CEBE] dark:border-[#1E2E54] text-[#1C1917] dark:text-[#F4F7FB] hover:bg-[#EBE6DF] dark:hover:bg-[#17254A] whitespace-nowrap shrink-0"
            >
              <Bell className="w-3.5 h-3.5 text-[#9A3412] dark:text-[#F5C542]" aria-hidden="true" />
              <span>
                {reminderSettings.enabled && notificationPermission === 'granted'
                  ? `3 Drops Active (${trioState.scheduleTimes.morning}·${trioState.scheduleTimes.afternoon}·${trioState.scheduleTimes.evening})`
                  : '3 Daily Drops'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleDarkLight}
              aria-label="Toggle dark mode"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#D6CEBE] dark:border-[#1E2E54] text-[#1C1917] dark:text-[#F4F7FB] hover:bg-[#EBE6DF] dark:hover:bg-[#17254A] whitespace-nowrap shrink-0"
            >
              {prefs.theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#F5C542]" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Nocturne</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={voice.isListening ? voice.stopListening : voice.startListening}
              aria-pressed={voice.isListening}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 border transition-colors whitespace-nowrap shrink-0 ${
                voice.isListening
                  ? 'bg-[#9A3412] text-white border-[#9A3412]'
                  : 'border-[#D6CEBE] dark:border-[#1E2E54] text-[#1C1917] dark:text-[#F4F7FB] hover:bg-[#EBE6DF] dark:hover:bg-[#17254A]'
              }`}
            >
              {voice.isListening ? (
                <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{voice.isListening ? 'Listening' : 'Voice'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#D6CEBE] dark:border-[#1E2E54] text-[#1C1917] dark:text-[#F4F7FB] hover:bg-[#EBE6DF] dark:hover:bg-[#17254A] whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Settings</span>
            </button>

            <PWAInstallButton />
          </div>
        </div>

        {/* Mobile/Tablet Tab Strip */}
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-[#E5DFD5] dark:border-[#1E2E54] px-4 py-2 flex items-center gap-5 overflow-x-auto text-xs font-medium"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`whitespace-nowrap shrink-0 pb-1 border-b-2 ${
                activeTab === item.id
                  ? 'border-[#9A3412] dark:border-[#F5C542] text-[#1C1917] dark:text-[#F4F7FB]'
                  : 'border-transparent text-[#57534E] dark:text-[#98A8C8]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Live Voice Feedback or Auth Notice Strip */}
      {(voice.lastActionFeedback || authError) && (
        <div
          role="status"
          aria-live="polite"
          className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4"
        >
          <div className="px-4 py-2.5 text-xs border border-[#D6CEBE] dark:border-[#1E2E54] bg-white dark:bg-[#101B38] flex flex-wrap items-center justify-between gap-2">
            <span>{authError || voice.lastActionFeedback}</span>
            {voice.lastTranscript && !authError && (
              <span className="font-mono text-[#78716C] dark:text-[#98A8C8]">
                “{voice.lastTranscript}”
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main
        id="main-content"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
      >
        {activeTab === 'start' && currentKeyItem && (
          <StartHereRoadmap
            decks={decks}
            activeDeck={activeDeck}
            activeDay={activeDay}
            currentKey={currentKeyItem}
            trioState={trioState}
            archiveCount={archiveEntries.length}
            dateFormat={prefs.dateFormat}
            timeZone={timeZone}
            now={now}
            reminderSettings={reminderSettings}
            notificationPermission={notificationPermission}
            isSignedIn={Boolean(user)}
            onUpdateTrioSlots={updateTrioSlots}
            onUpdateScheduleTimes={updateScheduleTimes}
            onApplyGrowthPlan={handleApplyGrowthPlan}
            onUpdateReminder={updateReminderSettings}
            onEnableNotifications={handleEnableNotifications}
            onSendTestNotification={handleSendTestNotification}
            onNavigate={setActiveTab}
            onSignIn={() => void handleSignIn()}
          />
        )}

        {activeTab === 'reader' && (
          <DailyReaderView
            decks={decks}
            activeDeck={activeDeck}
            activeDay={activeDay}
            trioState={trioState}
            dateFormat={prefs.dateFormat}
            timeZone={timeZone}
            now={now}
            archiveEntries={archiveEntries}
            isSpeaking={voice.isSpeaking}
            isOnline={isOnline}
            whatsappNumber={reminderSettings.whatsappNumber}
            onSelectDeck={(deckId) => updateTrioSlots({ morning: deckId })}
            onSelectDay={(day) => updatePreferences({ activeDay: day })}
            onUpdateTrioSlots={updateTrioSlots}
            onToggleDropComplete={handleToggleDropComplete}
            onSaveStewardshipNote={handleSaveStewardshipNote}
            onToggleComplete={handleToggleComplete}
            onArchiveKey={handleArchiveKey}
            onReadAloud={(text, langCode) => voice.speakText(text, langCode)}
            onStopSpeaking={voice.stopSpeaking}
            onSendTestNotification={handleSendTestNotification}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'banquet' && (
          <BanquetTableView
            selectedWeek={trioState.selectedWeek}
            selectedFruitId={trioState.selectedFruitId}
            maturedFruits={trioState.maturedFruits}
            scheduleTimes={trioState.scheduleTimes}
            onSelectWeek={(week) =>
              setTrioState((prev) => ({ ...prev, selectedWeek: week }))
            }
            onSelectFruit={(fruitId) =>
              setTrioState((prev) => ({ ...prev, selectedFruitId: fruitId }))
            }
            onToggleFruitMatured={handleToggleFruitMatured}
            onSaveFruitToArchive={handleSaveFruitToLedgerById}
            onReadAloud={(text) => voice.speakText(text, 'en-US')}
            onInspectIn3D={(fruitId) => {
              setTrioState((prev) => ({ ...prev, selectedFruitId: fruitId }));
              setActiveTab('observatory');
            }}
          />
        )}

        {activeTab === 'observatory' && (
          <ConduitObservatoryView
            decks={decks}
            activeTrio={trioState.activeTrio}
            scheduleTimes={trioState.scheduleTimes}
            selectedFruitId={trioState.selectedFruitId}
            maturedFruits={trioState.maturedFruits}
            onSelectFruit={(fruitId) =>
              setTrioState((prev) => ({ ...prev, selectedFruitId: fruitId }))
            }
            onToggleFruitMatured={handleToggleFruitMatured}
            onSaveFruitToArchive={handleSaveFruitToLedgerById}
            onReadAloud={(text) => voice.speakText(text, 'en-US')}
            onOpenBanquetWeek={(week) => {
              setTrioState((prev) => ({ ...prev, selectedWeek: week }));
              setActiveTab('banquet');
            }}
          />
        )}

        {activeTab === 'books' && (
          <BookLibraryView
            decks={decks}
            activeDeckId={activeDeck.id}
            trioState={trioState}
            isOnline={isOnline}
            isDistilling={isDistilling}
            distillError={distillError}
            onUpdateTrioSlots={updateTrioSlots}
            onAutoRotateTrio={handleAutoRotateTrio}
            onSelectBookAndRead={(deckId, slot = 'morning') => {
              updateTrioSlots({ [slot]: deckId });
              setActiveTab('reader');
              const chosen = decks.find((d) => d.id === deckId);
              if (chosen) {
                showToast(`Assigned "${chosen.title}" to your ${slot} Tree of Life drop.`);
              }
            }}
            onDistillSubmit={handleDistillSubmit}
          />
        )}

        {activeTab === 'archive' && (
          <ArchiveLibraryView
            entries={archiveEntries}
            dateFormat={prefs.dateFormat}
            timeZone={timeZone}
            onUpdateNote={handleUpdateArchiveNote}
            onDeleteEntry={handleDeleteArchiveEntry}
            onSyncSingleToScrollVault={(entry) => void copySingleEntryForScrollVault(entry)}
            onJumpToReader={(deckId, day) => {
              updatePreferences({ activeDeckId: deckId, activeDay: day });
              setActiveTab('reader');
            }}
          />
        )}

        {activeTab === 'scrollvault' && (
          <ScrollVaultSyncView
            isOnline={isOnline}
            archiveEntries={archiveEntries}
            dateFormat={prefs.dateFormat}
            timeZone={timeZone}
            onMarkTransferred={markEntriesTransferredToScrollVault}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E5DFD5] dark:border-[#1E2E54] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#78716C] dark:text-[#98A8C8]">
          <span>
            Wisdom Keys — 3 Daily Tree of Life Fruit Cue Cards (Insight · Responsibility · Maturity)
          </span>
          <span>
            {user
              ? `Cloud Sync Active (${user.email})`
              : 'Offline-Ready Local Mode · Sign in with Google to sync across devices'}
          </span>
        </div>
      </footer>

      {/* Offline Connectivity Banner */}
      {!isOnline && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#9A3412] text-white shadow-lg"
        >
          <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Offline Mode — Reading from local cache</span>
        </div>
      )}

      {/* Action Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 max-w-md px-4 py-2.5 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5C542] dark:text-[#060B19] shadow-lg"
        >
          {toastMessage}
        </div>
      )}

      {/* Settings, Accessibility & Voice Drawer */}
      <AccessibilityVoiceDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        prefs={prefs}
        onUpdatePrefs={updatePreferences}
        now={now}
        timeZone={timeZone}
        voiceSupported={voice.isSupported}
        isListening={voice.isListening}
        voiceLang={voice.voiceLang}
        onChangeVoiceLang={voice.setVoiceLang}
        onToggleListening={voice.isListening ? voice.stopListening : voice.startListening}
        userEmail={user?.email ?? null}
        onSignOut={() => void handleSignOut()}
      />
    </div>
  );
}
