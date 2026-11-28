import { useEffect, useState } from 'react';
import type { DateFormatMode } from '../types/wisdom';

export function getDeviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function getTodayIsoDateInTimeZone(timeZone: string, date: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatLocalizedDate(
  dateInput: Date | string,
  mode: DateFormatMode,
  timeZone: string
): string {
  const date =
    typeof dateInput === 'string'
      ? /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
        ? new Date(`${dateInput}T12:00:00Z`)
        : new Date(dateInput)
      : dateInput;

  if (Number.isNaN(date.getTime())) {
    return String(dateInput);
  }

  try {
    if (mode === 'iso') {
      return getTodayIsoDateInTimeZone(timeZone, date);
    }
    if (mode === 'en-US') {
      return new Intl.DateTimeFormat('en-US', {
        timeZone,
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(date);
    }
    if (mode === 'ja-Era') {
      return new Intl.DateTimeFormat('ja-JP-u-ca-japanese', {
        timeZone,
        era: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'short',
      }).format(date);
    }
    // ja-JP standard
    return new Intl.DateTimeFormat('ja-JP', {
      timeZone,
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatLocalizedTime(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZoneName: 'short',
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}

export function useSyncedClock() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [timeZone, setTimeZone] = useState<string>(() => getDeviceTimeZone());

  useEffect(() => {
    const syncTime = () => {
      setNow(new Date());
      const detected = getDeviceTimeZone();
      setTimeZone((prev) => (prev !== detected ? detected : prev));
    };

    const interval = window.setInterval(syncTime, 30_000);
    window.addEventListener('focus', syncTime);
    document.addEventListener('visibilitychange', syncTime);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncTime);
      document.removeEventListener('visibilitychange', syncTime);
    };
  }, []);

  return { now, timeZone };
}
