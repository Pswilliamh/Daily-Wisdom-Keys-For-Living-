import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  FileText,
  RefreshCw,
} from 'lucide-react';
import type { ArchiveEntry, DateFormatMode, ScrollVaultStatusResponse } from '../types/wisdom';
import { formatLocalizedDate } from '../lib/dateLocale';

interface ScrollVaultSyncViewProps {
  isOnline: boolean;
  archiveEntries: ArchiveEntry[];
  dateFormat: DateFormatMode;
  timeZone: string;
  onMarkTransferred: (entryIds: string[]) => void;
}

function buildMarkdownBundle(
  entries: ArchiveEntry[],
  dateFormat: DateFormatMode,
  timeZone: string
): string {
  const header = [
    `# Wisdom Keys — ScrollVault Archive`,
    `Exported: ${formatLocalizedDate(new Date(), dateFormat, timeZone)} (${timeZone})`,
    `Entries: ${entries.length}`,
    '',
  ];

  const body = entries.flatMap((entry) => [
    `## Day ${String(entry.day).padStart(2, '0')} — ${entry.key_title_en}`,
    `- **Book**: ${entry.bookTitle} — ${entry.author}`,
    `- **Phase**: ${entry.arc_phase} · ${entry.chapter_ref}`,
    `- **Topic**: ${entry.topic_en}`,
    `- **Date**: ${formatLocalizedDate(entry.archivedDate, dateFormat, timeZone)}`,
    '',
    `### Daily Insight`,
    entry.insight_en,
    '',
    `### Today's Practice`,
    entry.action_prompt_en,
    ...(entry.reflectionNote ? ['', `### Personal Reflection`, entry.reflectionNote] : []),
    ...(entry.tags.length > 0 ? ['', `Tags: ${entry.tags.join(', ')}`] : []),
    '',
    '---',
    '',
  ]);

  return [...header, ...body].join('\n');
}

export const ScrollVaultSyncView: React.FC<ScrollVaultSyncViewProps> = ({
  isOnline,
  archiveEntries,
  dateFormat,
  timeZone,
  onMarkTransferred,
}) => {
  const [status, setStatus] = useState<ScrollVaultStatusResponse | null>(null);
  const [checking, setChecking] = useState(false);
  const [copiedMode, setCopiedMode] = useState<'markdown' | 'json' | null>(null);
  const [onlyUnsynced, setOnlyUnsynced] = useState(false);

  const checkStatus = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/scrollvault/status');
      if (res.ok) {
        const data = (await res.json()) as ScrollVaultStatusResponse;
        setStatus(data);
      }
    } catch {
      setStatus(null);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (isOnline) {
      void checkStatus();
    }
  }, [isOnline]);

  const syncedCount = archiveEntries.filter((e) => e.scrollVaultStatus === 'synced').length;
  const pendingEntries = archiveEntries.filter((e) => e.scrollVaultStatus !== 'synced');
  const activeEntries = onlyUnsynced ? pendingEntries : archiveEntries;

  const buildJsonString = (entries: ArchiveEntry[]) =>
    JSON.stringify(
      {
        source: 'Wisdom Keys',
        target: 'https://scrollvault-20.vercel.app/',
        exportedAt: new Date().toISOString(),
        timezone: timeZone,
        count: entries.length,
        records: entries,
      },
      null,
      2
    );

  const handleCopy = async (mode: 'markdown' | 'json') => {
    if (activeEntries.length === 0) return;
    const text =
      mode === 'markdown'
        ? buildMarkdownBundle(activeEntries, dateFormat, timeZone)
        : buildJsonString(activeEntries);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      onMarkTransferred(activeEntries.map((e) => e.id));
      window.setTimeout(() => setCopiedMode(null), 2400);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleDownload = (mode: 'markdown' | 'json') => {
    if (activeEntries.length === 0) return;
    const content =
      mode === 'markdown'
        ? buildMarkdownBundle(activeEntries, dateFormat, timeZone)
        : buildJsonString(activeEntries);
    const mime = mode === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json';
    const ext = mode === 'markdown' ? 'md' : 'json';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scrollvault-wisdom-keys-${new Date().toISOString().slice(0, 10)}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onMarkTransferred(activeEntries.map((e) => e.id));
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E5DFD5] dark:border-[#2B2825]">
        <div className="space-y-1.5">
          <p className="text-xs text-[#9A3412] dark:text-[#E09F5A] font-medium">
            Personal Library Handoff
          </p>
          <h1 className="text-3xl font-serif font-semibold">ScrollVault Library Bridge</h1>
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E] max-w-2xl">
            Copy or export your saved Wisdom Keys directly for{' '}
            <a
              href="https://scrollvault-20.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#9A3412] dark:text-[#E09F5A] inline-flex items-center gap-1"
            >
              <span>scrollvault-20.vercel.app</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>{' '}
            with no extra keys or configuration needed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void checkStatus()}
            disabled={checking || !isOnline}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#36322E] hover:bg-[#F4EFE7] dark:hover:bg-[#24211E] disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Check Status</span>
          </button>

          <a
            href="https://scrollvault-20.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5F2EC] dark:text-[#11100F] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <span>Open ScrollVault</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Main Handoff Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 hc-surface bg-white dark:bg-[#191715] border border-[#E5DFD5] dark:border-[#2B2825] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-serif font-semibold">Transfer Archive to ScrollVault</h2>
            <label className="inline-flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A8A29E] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyUnsynced}
                onChange={(e) => setOnlyUnsynced(e.target.checked)}
              />
              <span>Only untransferred entries ({pendingEntries.length})</span>
            </label>
          </div>

          <dl className="grid grid-cols-3 gap-4 py-4 border-y border-[#E5DFD5] dark:border-[#2B2825]">
            <div>
              <dt className="text-xs text-[#78716C] dark:text-[#A8A29E]">Archived Keys</dt>
              <dd className="text-2xl font-mono tabular-nums font-medium mt-1">
                {archiveEntries.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#78716C] dark:text-[#A8A29E]">Sent to ScrollVault</dt>
              <dd className="text-2xl font-mono tabular-nums font-medium mt-1 text-[#14532D] dark:text-[#86EFAC]">
                {syncedCount}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#78716C] dark:text-[#A8A29E]">Ready to Send</dt>
              <dd className="text-2xl font-mono tabular-nums font-medium mt-1 text-[#9A3412] dark:text-[#E09F5A]">
                {pendingEntries.length}
              </dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={activeEntries.length === 0}
              onClick={() => void handleCopy('markdown')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5F2EC] dark:text-[#11100F] disabled:opacity-40 hover:opacity-90"
            >
              {copiedMode === 'markdown' ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {copiedMode === 'markdown'
                  ? 'Copied Markdown'
                  : `Copy Markdown (${activeEntries.length})`}
              </span>
            </button>

            <button
              type="button"
              disabled={activeEntries.length === 0}
              onClick={() => void handleCopy('json')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#36322E] hover:bg-[#F4EFE7] dark:hover:bg-[#24211E] disabled:opacity-40"
            >
              {copiedMode === 'json' ? (
                <Check className="w-3.5 h-3.5 text-[#14532D] dark:text-[#86EFAC]" aria-hidden="true" />
              ) : (
                <FileJson className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {copiedMode === 'json'
                  ? 'Copied JSON'
                  : `Copy JSON Bundle (${activeEntries.length})`}
              </span>
            </button>

            <button
              type="button"
              disabled={activeEntries.length === 0}
              onClick={() => handleDownload('markdown')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#36322E] hover:bg-[#F4EFE7] dark:hover:bg-[#24211E] disabled:opacity-40"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download .md Archive</span>
            </button>

            <button
              type="button"
              disabled={activeEntries.length === 0}
              onClick={() => handleDownload('json')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#D6CEBE] dark:border-[#36322E] hover:bg-[#F4EFE7] dark:hover:bg-[#24211E] disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download .json Archive</span>
            </button>
          </div>

          <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
            Copying or downloading automatically marks the included entries as transferred in your Cloud Firestore archive and offline cache so you always know what is already in ScrollVault.
          </p>
        </div>

        {/* Right Column: Live ScrollVault Status */}
        <div className="lg:col-span-4 hc-surface bg-white dark:bg-[#191715] border border-[#E5DFD5] dark:border-[#2B2825] p-6 space-y-5">
          <h2 className="text-xl font-serif font-semibold">ScrollVault Status</h2>

          <dl className="divide-y divide-[#E5DFD5] dark:divide-[#2B2825] text-xs">
            <div className="py-3 flex items-center justify-between gap-2">
              <dt className="text-[#78716C] dark:text-[#A8A29E]">Destination</dt>
              <dd className="font-mono">scrollvault-20.vercel.app</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-2">
              <dt className="text-[#78716C] dark:text-[#A8A29E]">Availability</dt>
              <dd className="font-medium">
                {!isOnline
                  ? 'Offline (Local export ready)'
                  : status?.rootReachable
                    ? `Online (${status.latencyMs}ms)`
                    : 'Not verified'}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-2">
              <dt className="text-[#78716C] dark:text-[#A8A29E]">Offline Ready</dt>
              <dd className="font-medium text-[#14532D] dark:text-[#86EFAC]">Yes</dd>
            </div>
          </dl>

          <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
            Your archive stays organized by date and topic inside Wisdom Keys with automatic Cloud Firestore sync across devices, and can be moved into ScrollVault whenever you want—even offline.
          </p>
        </div>
      </div>
    </div>
  );
};
