import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  RotateCcw,
  Share2,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import { buildShareSummary, formatDateTime, formatDifficulty } from '../lib/format.ts';
import type { CompletionReason, Difficulty, SavedResultRecord } from '../shared/types.ts';

interface ResultsPanelProps {
  wpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalMistakes: number;
  maxStreak: number;
  timeTakenSeconds: number;
  difficulty: Difficulty;
  completionReason: CompletionReason;
  saveStatus: 'saving' | 'saved' | 'error';
  saveError: string | null;
  savedRecord: SavedResultRecord | null;
  playerName: string;
  onSavePlayerName: (nextName: string) => Promise<void>;
  onRetrySave: () => void;
  onTryAgain: () => void;
  onViewHistory: () => void;
}

export function ResultsPanel({
  wpm,
  accuracy,
  correctChars,
  incorrectChars,
  totalMistakes,
  maxStreak,
  timeTakenSeconds,
  difficulty,
  completionReason,
  saveStatus,
  saveError,
  savedRecord,
  playerName,
  onSavePlayerName,
  onRetrySave,
  onTryAgain,
  onViewHistory,
}: ResultsPanelProps) {
  const [copied, setCopied] = useState(false);
  const [nameInput, setNameInput] = useState(playerName);
  const [nameSaving, setNameSaving] = useState(false);
  const [nameUpdated, setNameUpdated] = useState(false);

  const handleShare = async () => {
    const text = buildShareSummary({
      wpm,
      accuracy: Math.round(accuracy * 10) / 10,
      difficulty,
      timeTakenSeconds,
      mistakes: totalMistakes,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback copy method for restricted clipboard contexts
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      } finally {
        document.body.removeChild(temp);
      }
    }
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setNameSaving(true);
    setNameUpdated(false);
    try {
      await onSavePlayerName(trimmed);
      setNameUpdated(true);
      setTimeout(() => setNameUpdated(false), 2500);
    } finally {
      setNameSaving(false);
    }
  };

  return (
    <section
      aria-label="Test results"
      className="tc-animate-in overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)] dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_12px_40px_rgba(0,0,0,0.32)]"
    >
      {/* Top celebratory accent bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#FFD600] via-[#FFE14D] to-[#13CFE0]" />

      <div className="p-6 sm:p-9 lg:p-10">
        {/* Heading */}
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFD600]/20 text-[#9B7500] dark:bg-[#FFD600]/15 dark:text-[#FFD600]">
            <Sparkles className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl dark:text-white text-balance">
            Excellent Work! Your typing test is complete.
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {completionReason === 'passage_completed'
              ? 'You finished the entire passage cleanly.'
              : 'Time expired — here is your verified performance summary.'}
            {' · '}
            {formatDifficulty(difficulty)} difficulty
          </p>
        </div>

        {/* Hero metrics row */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#FAFBFD] p-5 text-center border border-slate-200/70 dark:bg-slate-900/70 dark:border-slate-800">
            <div className="text-xs font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
              FINAL WPM
            </div>
            <div className="mt-1.5 font-mono text-5xl font-bold tracking-tight text-[#111827] tabular-nums dark:text-white">
              {wpm}
            </div>
            <div className="mt-1 text-xs font-medium text-slate-400 dark:text-slate-500">
              words per minute
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAFBFD] p-5 text-center border border-slate-200/70 dark:bg-slate-900/70 dark:border-slate-800">
            <div className="text-xs font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
              FINAL ACCURACY
            </div>
            <div className="mt-1.5 font-mono text-5xl font-bold tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400">
              {accuracy.toFixed(1)}%
            </div>
            <div className="mt-1 text-xs font-medium text-slate-400 dark:text-slate-500">
              best streak: {maxStreak} chars
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAFBFD] p-5 text-center border border-slate-200/70 dark:bg-slate-900/70 dark:border-slate-800">
            <div className="text-xs font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
              TIME TAKEN
            </div>
            <div className="mt-1.5 font-mono text-5xl font-bold tracking-tight text-[#0B8B96] tabular-nums dark:text-[#13CFE0]">
              {timeTakenSeconds.toFixed(1)}s
            </div>
            <div className="mt-1 text-xs font-medium text-slate-400 dark:text-slate-500">
              {formatDifficulty(difficulty)} mode
            </div>
          </div>
        </div>

        {/* Detailed character breakdown */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200/70 px-4 py-3 text-center dark:border-slate-800">
            <div className="text-[11px] font-bold tracking-[0.06em] text-slate-500 dark:text-slate-400">
              CORRECT CHARS
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {correctChars}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/70 px-4 py-3 text-center dark:border-slate-800">
            <div className="text-[11px] font-bold tracking-[0.06em] text-slate-500 dark:text-slate-400">
              INCORRECT CHARS
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-rose-600 tabular-nums dark:text-rose-400">
              {incorrectChars}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/70 px-4 py-3 text-center dark:border-slate-800">
            <div className="text-[11px] font-bold tracking-[0.06em] text-slate-500 dark:text-slate-400">
              TOTAL MISTAKES
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-[#111827] tabular-nums dark:text-white">
              {totalMistakes}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/70 px-4 py-3 text-center dark:border-slate-800">
            <div className="text-[11px] font-bold tracking-[0.06em] text-slate-500 dark:text-slate-400">
              DIFFICULTY
            </div>
            <div className="mt-1 text-xl font-bold text-[#111827] dark:text-white">
              {formatDifficulty(difficulty)}
            </div>
          </div>
        </div>

        {/* Server save status banner */}
        <div className="mt-6">
          {saveStatus === 'saving' && (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <Loader2 className="h-4 w-4 animate-spin text-[#0B8B96] dark:text-[#13CFE0]" />
              <span>Saving your score with an official server timestamp...</span>
            </div>
          )}

          {saveStatus === 'saved' && savedRecord && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-800 sm:flex-row dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Score saved successfully.</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700/90 dark:text-emerald-300/90">
                <Clock className="h-3.5 w-3.5" />
                <span>{formatDateTime(savedRecord.completedAt)}</span>
              </div>
            </div>
          )}

          {saveStatus === 'error' && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:flex-row dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{saveError || 'Could not save your score.'}</span>
              </div>
              <button
                type="button"
                onClick={onRetrySave}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-rose-700 cursor-pointer shrink-0"
              >
                Retry Save
              </button>
            </div>
          )}
        </div>

        {/* Optional leaderboard display name update */}
        {saveStatus === 'saved' && (
          <form
            onSubmit={handleNameSubmit}
            className="mt-4 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center"
          >
            <label htmlFor="result-player-name" className="text-xs font-semibold text-slate-500 dark:text-slate-400 sm:mr-1">
              Leaderboard name:
            </label>
            <input
              id="result-player-name"
              type="text"
              maxLength={32}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your name"
              className="rounded-xl border border-slate-200 bg-[#FAFBFD] px-3.5 py-2 text-sm font-medium text-[#111827] outline-none transition-colors focus:border-[#FFD600] focus:ring-2 focus:ring-[#FFD600]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={nameSaving || !nameInput.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#111827] transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              {nameSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : nameUpdated ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <UserCheck className="h-3.5 w-3.5" />
              )}
              <span>{nameUpdated ? 'Updated' : 'Save Name'}</span>
            </button>
          </form>
        )}

        {/* Action buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onTryAgain}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FFD600] px-6 py-3 text-sm font-bold text-[#111827] shadow-sm transition-all duration-150 hover:bg-[#f2cb00] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2.4} />
            <span>Try Again</span>
          </button>

          <button
            type="button"
            onClick={onViewHistory}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#111827] transition-all duration-150 hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13CFE0]"
          >
            <History className="h-4 w-4" />
            <span>View History</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#111827] transition-all duration-150 hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13CFE0]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                <span>Share Results</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
