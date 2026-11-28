import React, { useState } from 'react';
import { FileText, Loader2, Upload } from 'lucide-react';
import type { WisdomDeck } from '../types/wisdom';
import { COVER_CUSTOM_MANUSCRIPT_IMAGE } from '../data/masterVaultDecks';

interface DistillerStudioViewProps {
  isOnline: boolean;
  isDistilling: boolean;
  distillError: string | null;
  onDistillSubmit: (payload: {
    title: string;
    author: string;
    category: string;
    sourceType: 'MASTER_VAULT' | 'USER_UPLOADED_BOOK';
    sourceText: string;
  }) => Promise<WisdomDeck | null>;
}

const SAMPLE_MANUSCRIPT = `Chapter 1: Foundations of Deliberate Growth
Sustainable personal growth is rarely the result of sudden intensity. Across centuries of contemplative craft and practical stewardship, durable transformation emerges from three sequential stages: Foundation, Mechanics, and Fruit. In the Foundation stage, a reader examines their governing worldview—what they value, how they interpret setbacks, and where they anchor their daily attention. Without sound premises, efficient techniques merely accelerate drift.

Chapter 2: The Mechanics of Daily Cadence
In the Mechanics stage, principles are translated into repeatable habits, review loops, and environmental architecture. Small daily practices compound silently when shielded from unnecessary distraction. By maintaining structured reflection notes organized by date and topic, learners turn fleeting reading moments into a searchable lifetime archive. Clear boundaries, honest feedback loops, and scheduled margin protect focus even when external responsibilities intensify.

Chapter 3: Fruit, Stewardship, and Enduring Legacy
In the Fruit stage, inner order matures into outward service. Wisdom that stays private eventually stagnates; wisdom shared through mentorship, patient craftsmanship, calm leadership, and generous community care multiplies across generations. The purpose of collecting insights is never hoarding knowledge, but living faithfully and leaving every entrusted field clearer, stronger, and more hospitable than we found it.`;

export const DistillerStudioView: React.FC<DistillerStudioViewProps> = ({
  isOnline,
  isDistilling,
  distillError,
  onDistillSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Personal Growth');
  const [sourceType, setSourceType] = useState<'USER_UPLOADED_BOOK' | 'MASTER_VAULT'>(
    'USER_UPLOADED_BOOK'
  );
  const [sourceText, setSourceText] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setSourceText(text.slice(0, 120_000));
    if (!title) {
      setTitle(file.name.replace(/\.(txt|md|markdown)$/i, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleLoadSample = () => {
    setTitle('Principles of Deliberate Stewardship');
    setAuthor('Study Manuscript');
    setCategory('Purpose & Stewardship');
    setSourceText(SAMPLE_MANUSCRIPT);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || sourceText.trim().length < 80) return;
    const created = await onDistillSubmit({
      title: title.trim(),
      author: author.trim() || 'Unknown Author',
      category: category.trim() || 'Personal Growth',
      sourceType,
      sourceText: sourceText.trim(),
    });
    if (created) {
      setTitle('');
      setAuthor('');
      setSourceText('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="hc-surface bg-white dark:bg-[#191715] border border-[#E5DFD5] dark:border-[#2B2825] p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-1">
        <h2 className="text-2xl font-serif font-semibold">
          Distill Your Own Book Into 30 Daily Keys
        </h2>
        <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
          Paste chapters, notes, or upload a plain-text manuscript. Wisdom Keys structures Days 1–10 (Foundation), Days 11–20 (Mechanics), and Days 21–30 (Fruit).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-2 space-y-1.5">
          <label htmlFor="distill-title" className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
            Book or Manuscript Title
          </label>
          <input
            id="distill-title"
            type="text"
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Meditations on Quiet Craft"
            className="w-full bg-[#FBF9F5] dark:bg-[#11100F] border border-[#D6CEBE] dark:border-[#36322E] px-3.5 py-2.5 text-sm text-[#1C1917] dark:text-[#F5F2EC]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="distill-author" className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
            Author
          </label>
          <input
            id="distill-author"
            type="text"
            maxLength={150}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="e.g., Marcus Aurelius"
            className="w-full bg-[#FBF9F5] dark:bg-[#11100F] border border-[#D6CEBE] dark:border-[#36322E] px-3.5 py-2.5 text-sm text-[#1C1917] dark:text-[#F5F2EC]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="distill-category" className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
            Category
          </label>
          <input
            id="distill-category"
            type="text"
            maxLength={80}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Leadership, Peace..."
            className="w-full bg-[#FBF9F5] dark:bg-[#11100F] border border-[#D6CEBE] dark:border-[#36322E] px-3.5 py-2.5 text-sm text-[#1C1917] dark:text-[#F5F2EC]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E5DFD5] dark:border-[#2B2825]">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#36322E] cursor-pointer hover:bg-[#F4EFE7] dark:hover:bg-[#24211E] transition-colors">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Upload .txt or .md</span>
            <input
              type="file"
              accept=".txt,.md,.markdown,text/plain"
              onChange={(e) => void handleFileUpload(e)}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#D6CEBE] dark:border-[#36322E] hover:bg-[#F4EFE7] dark:hover:bg-[#24211E] transition-colors"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Load Sample Text</span>
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#78716C] dark:text-[#A8A29E]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="sourceType"
              checked={sourceType === 'USER_UPLOADED_BOOK'}
              onChange={() => setSourceType('USER_UPLOADED_BOOK')}
            />
            <span>Personal Book</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="sourceType"
              checked={sourceType === 'MASTER_VAULT'}
              onChange={() => setSourceType('MASTER_VAULT')}
            />
            <span>Master Vault</span>
          </label>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#A8A29E]">
          <label htmlFor="distill-source">Source Manuscript Text</label>
          <span className="font-mono tabular-nums">
            {sourceText.length.toLocaleString()} / 120,000 chars
          </span>
        </div>
        <textarea
          id="distill-source"
          required
          rows={9}
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value.slice(0, 120_000))}
          placeholder="Paste chapters, essays, study notes, or book excerpts here (at least 80 characters)..."
          className="w-full bg-[#FBF9F5] dark:bg-[#11100F] border border-[#D6CEBE] dark:border-[#36322E] p-4 text-sm leading-relaxed text-[#1C1917] dark:text-[#F5F2EC]"
        />
      </div>

      {distillError && (
        <div
          role="alert"
          className="p-4 border border-[#DC2626]/40 bg-[#DC2626]/5 text-sm text-[#991B1B] dark:text-[#FCA5A5]"
        >
          {distillError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          <img
            src={COVER_CUSTOM_MANUSCRIPT_IMAGE}
            alt="Custom manuscript monograph cover preview"
            referrerPolicy="no-referrer"
            className="w-10 h-12 object-cover border border-[#E5DFD5] dark:border-[#2B2825]"
          />
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E] max-w-md">
            Your completed 30-day deck is saved offline immediately and synced to your library.
            {!isOnline && ' (Connect to the internet to distill a new manuscript.)'}
          </p>
        </div>

        <button
          type="submit"
          disabled={isDistilling || !isOnline || !title.trim() || sourceText.trim().length < 80}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#9A3412] text-white dark:bg-[#D97706] dark:text-[#11100F] disabled:opacity-45 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          {isDistilling && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{isDistilling ? 'Distilling 30 Keys…' : 'Create 30-Day Deck'}</span>
        </button>
      </div>
    </form>
  );
};
