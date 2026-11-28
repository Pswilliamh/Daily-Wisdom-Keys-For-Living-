import React from 'react';
import { Mic, MicOff, Moon, Sun, X } from 'lucide-react';
import type {
  DateFormatMode,
  FontSizeMode,
  ThemeMode,
  UserPreferences,
} from '../types/wisdom';
import { formatLocalizedDate, formatLocalizedTime } from '../lib/dateLocale';
import { PWAInstallButton } from './PWAInstallButton';

interface AccessibilityVoiceDrawerProps {
  open: boolean;
  onClose: () => void;
  prefs: UserPreferences;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  now: Date;
  timeZone: string;
  voiceSupported: boolean;
  isListening: boolean;
  voiceLang: 'en-US' | 'ja-JP';
  onChangeVoiceLang: (lang: 'en-US' | 'ja-JP') => void;
  onToggleListening: () => void;
  userEmail: string | null;
  onSignOut: () => void;
}

export const AccessibilityVoiceDrawer: React.FC<AccessibilityVoiceDrawerProps> = ({
  open,
  onClose,
  prefs,
  onUpdatePrefs,
  now,
  timeZone,
  voiceSupported,
  isListening,
  voiceLang,
  onChangeVoiceLang,
  onToggleListening,
  userEmail,
  onSignOut,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Reading Preferences, Accessibility, and Voice Commands"
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full overflow-y-auto bg-[#FBF9F5] dark:bg-[#141311] border-l border-[#D6CEBE] dark:border-[#2B2825] p-6 space-y-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5DFD5] dark:border-[#2B2825]">
          <div>
            <h2 className="text-2xl font-serif font-semibold">
              Settings &amp; Accessibility
            </h2>
            <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">
              Appearance, date format, reading comfort, and hands-free voice
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 text-[#78716C] hover:text-[#1C1917] dark:hover:text-[#F5F2EC]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme & Appearance */}
        <section className="space-y-3">
          <h3 className="text-sm font-medium">Theme</h3>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: 'light', label: 'Light', icon: Sun },
                { value: 'dark', label: 'Dark', icon: Moon },
                { value: 'system', label: 'System', icon: null },
              ] as Array<{ value: ThemeMode; label: string; icon: typeof Sun | null }>
            ).map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => onUpdatePrefs({ theme: value })}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium border transition-colors ${
                  prefs.theme === value
                    ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917] dark:bg-[#F5F2EC] dark:text-[#11100F] dark:border-[#F5F2EC]'
                    : 'border-[#D6CEBE] dark:border-[#36322E] text-[#57534E] dark:text-[#A8A29E]'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Localized Date Formatting & Auto Time Zone */}
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-medium">Localized Date Format</h3>
            <span className="text-[11px] font-mono text-[#78716C] dark:text-[#A8A29E]">
              {timeZone}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: 'en-US', label: 'English (US)' },
                { value: 'iso', label: 'ISO 8601' },
                { value: 'ja-JP', label: 'Japanese (Gregorian)' },
                { value: 'ja-Era', label: 'Japanese (Reiwa Era)' },
              ] as Array<{ value: DateFormatMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdatePrefs({ dateFormat: opt.value })}
                className={`py-2 px-3 text-xs font-medium border text-left transition-colors ${
                  prefs.dateFormat === opt.value
                    ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917] dark:bg-[#F5F2EC] dark:text-[#11100F] dark:border-[#F5F2EC]'
                    : 'border-[#D6CEBE] dark:border-[#36322E] text-[#57534E] dark:text-[#A8A29E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs font-mono tabular-nums text-[#78716C] dark:text-[#A8A29E]">
            Preview: {formatLocalizedDate(now, prefs.dateFormat, timeZone)} · {formatLocalizedTime(now, timeZone)}
          </p>
        </section>

        {/* Accessibility */}
        <section className="space-y-3 pt-4 border-t border-[#E5DFD5] dark:border-[#2B2825]">
          <h3 className="text-sm font-medium">Reading Accessibility</h3>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: 'standard', label: 'Standard' },
                { value: 'large', label: 'Large' },
                { value: 'xlarge', label: 'Extra Large' },
              ] as Array<{ value: FontSizeMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdatePrefs({ fontSize: opt.value })}
                className={`py-2 px-2 text-xs font-medium border transition-colors ${
                  prefs.fontSize === opt.value
                    ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917] dark:bg-[#F5F2EC] dark:text-[#11100F] dark:border-[#F5F2EC]'
                    : 'border-[#D6CEBE] dark:border-[#36322E] text-[#57534E] dark:text-[#A8A29E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <label className="flex items-center justify-between py-2 text-xs cursor-pointer">
            <span>High Contrast Borders</span>
            <input
              type="checkbox"
              checked={prefs.highContrast}
              onChange={(e) => onUpdatePrefs({ highContrast: e.target.checked })}
            />
          </label>
          <label className="flex items-center justify-between py-2 text-xs cursor-pointer">
            <span>Reduce Motion</span>
            <input
              type="checkbox"
              checked={prefs.reducedMotion}
              onChange={(e) => onUpdatePrefs({ reducedMotion: e.target.checked })}
            />
          </label>
        </section>

        {/* Hands-Free Voice Navigation */}
        <section className="space-y-3 pt-4 border-t border-[#E5DFD5] dark:border-[#2B2825]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Hands-Free Voice Commands</h3>
            <select
              aria-label="Voice recognition language"
              value={voiceLang}
              onChange={(e) => onChangeVoiceLang(e.target.value as 'en-US' | 'ja-JP')}
              className="text-xs bg-white dark:bg-[#191715] border border-[#D6CEBE] dark:border-[#36322E] px-2 py-1"
            >
              <option value="en-US">English (US)</option>
              <option value="ja-JP">Japanese (JP)</option>
            </select>
          </div>
          <button
            type="button"
            disabled={!voiceSupported}
            onClick={onToggleListening}
            className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium border transition-colors ${
              isListening
                ? 'bg-[#9A3412] text-white border-[#9A3412]'
                : 'border-[#D6CEBE] dark:border-[#36322E] text-[#1C1917] dark:text-[#F5F2EC]'
            } disabled:opacity-40`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>
              {!voiceSupported
                ? 'Voice Recognition Not Supported'
                : isListening
                  ? 'Stop Voice Listening'
                  : 'Start Hands-Free Voice'}
            </span>
          </button>
          <dl className="text-xs text-[#57534E] dark:text-[#A8A29E] space-y-1.5">
            <div className="flex justify-between gap-2">
              <dt>“Next day” / “Previous day”</dt>
              <dd>Move between days</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>“Day 15”</dt>
              <dd>Jump to a specific day</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>“Open books”</dt>
              <dd>Browse the book library</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>“Open archive”</dt>
              <dd>View saved Wisdom Keys</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>“Read aloud” / “Stop”</dt>
              <dd>Play or pause audio reading</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>“Dark mode” / “Light mode”</dt>
              <dd>Switch reading theme</dd>
            </div>
          </dl>
        </section>

        {/* PWA & Account Footer */}
        <section className="space-y-3 pt-4 border-t border-[#E5DFD5] dark:border-[#2B2825]">
          <PWAInstallButton />
          {userEmail && (
            <div className="flex items-center justify-between gap-3 pt-2 text-xs">
              <span className="truncate text-[#78716C] dark:text-[#A8A29E]">{userEmail}</span>
              <button
                type="button"
                onClick={onSignOut}
                className="px-3 py-1.5 border border-[#D6CEBE] dark:border-[#36322E] hover:bg-[#EBE6DF] dark:hover:bg-[#24211E] whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
