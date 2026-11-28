import React, { useMemo, useState } from 'react';
import { CloudUpload, Download, Search, Trash2, Edit3, Check } from 'lucide-react';
import type { ArchiveEntry, ArcPhase, DateFormatMode } from '../types/wisdom';
import { formatLocalizedDate } from '../lib/dateLocale';

interface ArchiveLibraryViewProps {
  entries: ArchiveEntry[];
  dateFormat: DateFormatMode;
  timeZone: string;
  onUpdateNote: (entryId: string, reflectionNote: string, tags: string[]) => void;
  onDeleteEntry: (entryId: string) => void;
  onSyncSingleToScrollVault: (entry: ArchiveEntry) => void;
  onJumpToReader: (deckId: string, day: number) => void;
}

export const ArchiveLibraryView: React.FC<ArchiveLibraryViewProps> = ({
  entries,
  dateFormat,
  timeZone,
  onUpdateNote,
  onDeleteEntry,
  onSyncSingleToScrollVault,
  onJumpToReader,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [groupBy, setGroupBy] = useState<'date' | 'topic'>('date');
  const [phaseFilter, setPhaseFilter] = useState<'All' | ArcPhase>('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState('');
  const [editTags, setEditTags] = useState('');

  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.topic_en) set.add(e.topic_en);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (phaseFilter !== 'All' && entry.arc_phase !== phaseFilter) return false;
      if (topicFilter !== 'All' && entry.topic_en !== topicFilter) return false;
      if (!q) return true;
      const haystack = [
        entry.key_title_en,
        entry.key_title_ja,
        entry.insight_en,
        entry.insight_ja,
        entry.action_prompt_en,
        entry.bookTitle,
        entry.author,
        entry.topic_en,
        entry.reflectionNote,
        entry.archivedDate,
        ...entry.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [entries, phaseFilter, searchQuery, topicFilter]);

  const grouped = useMemo(() => {
    const buckets = new Map<string, ArchiveEntry[]>();
    filtered.forEach((entry) => {
      const key = groupBy === 'date' ? entry.archivedDate : entry.topic_en;
      const existing = buckets.get(key) || [];
      existing.push(entry);
      buckets.set(key, existing);
    });
    const list = Array.from(buckets.entries());
    if (groupBy === 'date') {
      list.sort((a, b) => b[0].localeCompare(a[0]));
    } else {
      list.sort((a, b) => a[0].localeCompare(b[0]));
    }
    return list;
  }, [filtered, groupBy]);

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      timezone: timeZone,
      source: 'Wisdom Keys Personal Archive',
      count: filtered.length,
      entries: filtered,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wisdom-keys-archive-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const startEdit = (entry: ArchiveEntry) => {
    setEditingId(entry.id);
    setEditNote(entry.reflectionNote);
    setEditTags(entry.tags.join(', '));
  };

  const commitEdit = (entryId: string) => {
    const tags = editTags
      .split(/[,、]/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);
    onUpdateNote(entryId, editNote.trim(), tags);
    setEditingId(null);
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E5DFD5] dark:border-[#2B2825]">
        <div className="space-y-1.5">
          <p className="text-xs text-[#9A3412] dark:text-[#E09F5A] font-medium">
            Personal Growth Library
          </p>
          <h1 className="text-3xl font-serif font-semibold">Wisdom Keys Archive</h1>
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E] max-w-2xl">
            Every daily Wisdom Key and personal reflection you save, organized by date and topic, cached offline, and ready to bring into ScrollVault.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportJson}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#36322E] hover:bg-[#F4EFE7] dark:hover:bg-[#24211E] disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export JSON ({filtered.length})</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="hc-surface bg-white dark:bg-[#191715] border border-[#E5DFD5] dark:border-[#2B2825] p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search saved Wisdom Keys"
              placeholder="Search insights, topics, books, or notes…"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FBF9F5] dark:bg-[#11100F] border border-[#D6CEBE] dark:border-[#36322E]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] dark:bg-[#11100F] border border-[#D6CEBE] dark:border-[#36322E]"
            >
              <option value="All">All Topics</option>
              {availableTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 flex flex-wrap items-center justify-end gap-2">
            <div className="inline-flex p-0.5 bg-[#F4EFE7] dark:bg-[#24211E] border border-[#E5DFD5] dark:border-[#2B2825]">
              <button
                type="button"
                onClick={() => setGroupBy('date')}
                className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  groupBy === 'date'
                    ? 'bg-white dark:bg-[#191715] text-[#1C1917] dark:text-[#F5F2EC]'
                    : 'text-[#78716C] dark:text-[#A8A29E]'
                }`}
              >
                By Date
              </button>
              <button
                type="button"
                onClick={() => setGroupBy('topic')}
                className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  groupBy === 'topic'
                    ? 'bg-white dark:bg-[#191715] text-[#1C1917] dark:text-[#F5F2EC]'
                    : 'text-[#78716C] dark:text-[#A8A29E]'
                }`}
              >
                By Topic
              </button>
            </div>
          </div>
        </div>

        {/* Arc Phase Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E5DFD5] dark:border-[#2B2825]">
          <span className="text-xs text-[#78716C] dark:text-[#A8A29E] mr-1">Phase:</span>
          {(['All', 'Foundation', 'Mechanics', 'Fruit'] as const).map((phase) => (
            <button
              key={phase}
              type="button"
              onClick={() => setPhaseFilter(phase)}
              className={`px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                phaseFilter === phase
                  ? 'bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5F2EC] dark:text-[#11100F]'
                  : 'text-[#57534E] dark:text-[#A8A29E] hover:bg-[#F4EFE7] dark:hover:bg-[#24211E]'
              }`}
            >
              {phase}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State vs Grouped Entries */}
      {grouped.length === 0 ? (
        <div className="hc-surface bg-white dark:bg-[#191715] border border-[#E5DFD5] dark:border-[#2B2825] p-12 text-center space-y-3">
          <h2 className="text-xl font-serif font-semibold">No Saved Wisdom Keys Yet</h2>
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E] max-w-md mx-auto">
            Open any daily reading in Daily Key and select “Save to Archive” to start building your searchable personal growth library.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(([groupKey, groupItems]) => (
            <section key={groupKey} className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#D6CEBE] dark:border-[#2B2825] pb-2">
                <h2 className="text-lg font-serif font-semibold">
                  {groupBy === 'date'
                    ? formatLocalizedDate(groupKey, dateFormat, timeZone)
                    : groupKey}
                </h2>
                <span className="text-xs font-mono tabular-nums text-[#78716C] dark:text-[#A8A29E]">
                  {groupItems.length} {groupItems.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <div className="divide-y divide-[#E5DFD5] dark:divide-[#2B2825] bg-white dark:bg-[#191715] border border-[#E5DFD5] dark:border-[#2B2825]">
                {groupItems.map((entry) => {
                  const isEditing = editingId === entry.id;
                  const syncLabel =
                    entry.scrollVaultStatus === 'synced'
                      ? 'Sent to ScrollVault'
                      : entry.scrollVaultStatus === 'queued'
                        ? 'Queued for ScrollVault'
                        : 'Saved in Archive';

                  return (
                    <article key={entry.id} className="p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#78716C] dark:text-[#A8A29E]">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-mono tabular-nums text-[#9A3412] dark:text-[#E09F5A]">
                            Day {String(entry.day).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.bookTitle}</span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.topic_en}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatLocalizedDate(entry.archivedDate, dateFormat, timeZone)}
                          </span>
                        </div>
                        <span
                          className={`font-medium ${
                            entry.scrollVaultStatus === 'synced'
                              ? 'text-[#14532D] dark:text-[#86EFAC]'
                              : entry.scrollVaultStatus === 'queued'
                                ? 'text-[#9A3412] dark:text-[#FCD34D]'
                                : 'text-[#78716C] dark:text-[#A8A29E]'
                          }`}
                        >
                          {syncLabel}
                        </span>
                      </div>

                      <div className="space-y-2 max-w-3xl">
                        <button
                          type="button"
                          onClick={() => onJumpToReader(entry.deckId, entry.day)}
                          className="text-left text-xl font-serif font-semibold hover:underline"
                        >
                          {entry.key_title_en}
                        </button>
                        <p className="text-sm leading-relaxed text-[#44403C] dark:text-[#D6D3D1]">
                          {entry.insight_en}
                        </p>
                        <p className="text-xs text-[#57534E] dark:text-[#A8A29E] pt-1">
                          <span className="font-medium text-[#1C1917] dark:text-[#F5F2EC]">
                            Practice:{' '}
                          </span>
                          {entry.action_prompt_en}
                        </p>
                      </div>

                      {isEditing ? (
                        <div className="pt-3 border-t border-[#E5DFD5] dark:border-[#2B2825] space-y-3">
                          <textarea
                            rows={3}
                            maxLength={3000}
                            value={editNote}
                            onChange={(e) => setEditNote(e.target.value)}
                            placeholder="Write your personal takeaway or reflection..."
                            className="w-full bg-[#FBF9F5] dark:bg-[#11100F] border border-[#D6CEBE] dark:border-[#36322E] p-3 text-sm"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <input
                              type="text"
                              value={editTags}
                              onChange={(e) => setEditTags(e.target.value)}
                              placeholder="Tags (comma separated)"
                              className="flex-1 min-w-[200px] bg-[#FBF9F5] dark:bg-[#11100F] border border-[#D6CEBE] dark:border-[#36322E] px-3 py-1.5 text-xs"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="px-3 py-1.5 text-xs border border-[#D6CEBE] dark:border-[#36322E]"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => commitEdit(entry.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5F2EC] dark:text-[#11100F]"
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Save</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-3 border-t border-[#E5DFD5] dark:border-[#2B2825] flex flex-wrap items-start justify-between gap-4">
                          <div className="space-y-1 max-w-2xl">
                            {entry.reflectionNote ? (
                              <p className="text-sm text-[#292524] dark:text-[#E7E5E4]">
                                <span className="text-xs text-[#78716C] dark:text-[#A8A29E] mr-2">
                                  Personal Note:
                                </span>
                                {entry.reflectionNote}
                              </p>
                            ) : (
                              <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">
                                No personal reflection recorded yet.
                              </p>
                            )}
                            {entry.tags.length > 0 && (
                              <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">
                                Tags: {entry.tags.join(' · ')}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEdit(entry)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#D6CEBE] dark:border-[#36322E] hover:bg-[#F4EFE7] dark:hover:bg-[#24211E] whitespace-nowrap"
                            >
                              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit Note</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onSyncSingleToScrollVault(entry)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#D6CEBE] dark:border-[#36322E] hover:bg-[#F4EFE7] dark:hover:bg-[#24211E] whitespace-nowrap"
                            >
                              <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copy for ScrollVault</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteEntry(entry.id)}
                              aria-label={`Remove ${entry.key_title_en} from archive`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#991B1B] dark:text-[#FCA5A5] border border-transparent hover:border-[#DC2626]/40"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
