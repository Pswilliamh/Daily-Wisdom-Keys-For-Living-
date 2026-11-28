import type {
  DailyReminderSettings,
  DailySlot,
  HarvestFruit,
  WisdomDeck,
  WisdomKeyItem,
} from '../types/wisdom';
import { DEFAULT_REMINDER_SETTINGS } from '../types/wisdom';
import { getFruitForDayAndSlot } from '../data/twelveFruits';

const REMINDER_KEY = 'wisdom_keys_daily_reminder_v1';

export function loadReminderSettings(): DailyReminderSettings {
  try {
    const raw = window.localStorage.getItem(REMINDER_KEY);
    if (!raw) return DEFAULT_REMINDER_SETTINGS;
    return {
      ...DEFAULT_REMINDER_SETTINGS,
      ...(JSON.parse(raw) as Partial<DailyReminderSettings>),
    };
  } catch {
    return DEFAULT_REMINDER_SETTINGS;
  }
}

export function saveReminderSettings(settings: DailyReminderSettings): void {
  try {
    window.localStorage.setItem(REMINDER_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function getNotificationPermissionState(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function dispatchWisdomNotification(
  deck: WisdomDeck,
  keyItem: WisdomKeyItem,
  slot: DailySlot = 'morning'
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const fruit = getFruitForDayAndSlot(keyItem.day, slot);
  const slotTitle =
    slot === 'morning'
      ? 'Morning Drop (Insight)'
      : slot === 'afternoon'
        ? 'Afternoon Drop (Responsibility)'
        : 'Evening Drop (Maturity)';

  const title = `Fruit ${fruit.id}: ${fruit.shortName} · ${slotTitle}`;
  const body = `${deck.title} (Day ${keyItem.day}): "${keyItem.key_title_en}" — Bear Fruit: ${keyItem.action_prompt_en}`;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: `wisdom-key-day-${keyItem.day}-${slot}`,
        });
        return true;
      }
    }
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag: `wisdom-key-day-${keyItem.day}-${slot}`,
    });
    return true;
  } catch {
    return false;
  }
}

export function buildWhatsAppMessage(
  deck: WisdomDeck,
  keyItem: WisdomKeyItem,
  appUrl: string,
  fruit?: HarvestFruit
): string {
  const resolvedFruit = fruit || getFruitForDayAndSlot(keyItem.day, 'morning');
  return [
    `🌳 *Tree of Life Drop — Day ${keyItem.day} of 30*`,
    `*Fruit ${resolvedFruit.id} of 12: ${resolvedFruit.name}* (${resolvedFruit.dimension})`,
    `*${keyItem.key_title_en}* — _${deck.title} by ${deck.author}_`,
    '',
    keyItem.insight_en,
    '',
    `*Bear Fruit Action:* ${keyItem.action_prompt_en}`,
    '',
    `Open Wisdom Keys Observatory: ${appUrl}`,
  ].join('\n');
}

export function buildWhatsAppUrl(
  deck: WisdomDeck,
  keyItem: WisdomKeyItem,
  whatsappNumber = '',
  fruit?: HarvestFruit
): string {
  const appUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://wisdomkeys.app';
  const text = encodeURIComponent(buildWhatsAppMessage(deck, keyItem, appUrl, fruit));
  const cleanDigits = whatsappNumber.replace(/[^\d]/g, '');
  return cleanDigits
    ? `https://wa.me/${cleanDigits}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

function formatHHMM(timeHHMM: string, fallbackHH: number, fallbackMM: number): [string, string] {
  const [hhStr, mmStr] = (timeHHMM || '').split(':');
  const hh = String(Math.min(23, Math.max(0, Number(hhStr) ?? fallbackHH))).padStart(2, '0');
  const mm = String(Math.min(59, Math.max(0, Number(mmStr) ?? fallbackMM))).padStart(2, '0');
  return [hh, mm];
}

export function downloadDailyCalendarReminder(
  timeHHMM: string,
  deck: WisdomDeck,
  afternoonTime = '13:00',
  eveningTime = '20:00'
): void {
  const [mHH, mMM] = formatHHMM(timeHHMM, 8, 0);
  const [aHH, aMM] = formatHHMM(afternoonTime, 13, 0);
  const [eHH, eMM] = formatHHMM(eveningTime, 20, 0);

  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const slots: Array<{
    uidSuffix: string;
    hh: string;
    mm: string;
    summary: string;
    desc: string;
  }> = [
    {
      uidSuffix: 'morning',
      hh: mHH,
      mm: mMM,
      summary: `08:00 Tree of Life Drop (Insight) — ${deck.title}`,
      desc: `Morning Fruit Drop (Area of Insight & First Principles). Open Wisdom Keys: ${appUrl}`,
    },
    {
      uidSuffix: 'afternoon',
      hh: aHH,
      mm: aMM,
      summary: `13:00 Tree of Life Drop (Responsibility) — Wisdom Keys`,
      desc: `Afternoon Fruit Drop (Area of Responsibility & Systems). Open Wisdom Keys: ${appUrl}`,
    },
    {
      uidSuffix: 'evening',
      hh: eHH,
      mm: eMM,
      summary: `20:00 Tree of Life Drop (Maturity & Source) — Wisdom Keys`,
      desc: `Evening Fruit Drop (Area of Maturity & Sovereign Source). Open Wisdom Keys: ${appUrl}`,
    },
  ];

  const events = slots.flatMap((s) => [
    'BEGIN:VEVENT',
    `UID:wisdom-keys-${s.uidSuffix}-${Date.now()}@wisdomkeys`,
    `DTSTAMP:${y}${m}${d}T${s.hh}${s.mm}00`,
    `DTSTART:${y}${m}${d}T${s.hh}${s.mm}00`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY;COUNT=30',
    `SUMMARY:${s.summary}`,
    `DESCRIPTION:${s.desc}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${s.summary}`,
    'END:VALARM',
    'END:VEVENT',
  ]);

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wisdom Keys Observatory//3 Daily Fruit Drops//EN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wisdom-keys-3-daily-fruit-drops.ics';
  a.click();
  URL.revokeObjectURL(url);
}
