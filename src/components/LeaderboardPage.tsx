import { ArrowLeft, Award, Medal, RefreshCw, Trophy } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchLeaderboard } from '../lib/api.ts';
import { formatDifficulty, formatShortDate } from '../lib/format.ts';
import type { Difficulty, LeaderboardEntry } from '../shared/types.ts';

interface LeaderboardPageProps {
  onBackToPractice: () => void;
}

const FILTERS: ReadonlyArray<{ value: Difficulty | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

export function LeaderboardPage({ onBackToPractice }: LeaderboardPageProps) {
  const [filter, setFilter] = useState<Difficulty | 'all'>('all');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEntries = useCallback(async (selectedFilter: Difficulty | 'all') => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLeaderboard(selectedFilter);
      setEntries(data.entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load leaderboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEntries(filter);
  }, [filter, loadEntries]);

  const hasDemoRows = entries.some((e) => e.isDemo);

  return (
    <div className="tc-animate-in mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <button
            type="button"
            onClick={onBackToPractice}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#111827] dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Typing Test</span>
          </button>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFD600]/20 text-[#9B7500] dark:bg-[#FFD600]/15 dark:text-[#FFD600]">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl dark:text-white">
                Leaderboard
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Top personal best scores ranked by speed and precision.
              </p>
            </div>
          </div>
        </div>

        {/* Difficulty segmented filter */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === item.value
                    ? 'bg-[#FFD600] text-[#111827] shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void loadEntries(filter)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#111827] dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            aria-label="Refresh leaderboard"
            title="Refresh leaderboard"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Note on clearly labelled demo rows */}
      {hasDemoRows && !loading && !error && (
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Entries marked <span className="font-semibold text-slate-700 dark:text-slate-300">Demo</span> are sample showcase benchmarks. Complete a test to post your own verified score.
        </p>
      )}

      {/* Table container */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_6px_28px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
        {loading ? (
          <div className="divide-y divide-slate-100 p-4 dark:divide-slate-800/80">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 py-4 animate-pulse">
                <div className="h-5 w-10 rounded-md bg-slate-100 dark:bg-slate-800" />
                <div className="h-5 w-40 rounded-md bg-slate-100 dark:bg-slate-800" />
                <div className="h-5 w-16 rounded-md bg-slate-100 dark:bg-slate-800" />
                <div className="h-5 w-16 rounded-md bg-slate-100 dark:bg-slate-800" />
                <div className="h-5 w-24 rounded-md bg-slate-100 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>
            <button
              type="button"
              onClick={() => void loadEntries(filter)}
              className="rounded-xl bg-[#FFD600] px-4 py-2 text-xs font-bold text-[#111827] cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <p className="text-base font-bold text-[#111827] dark:text-white">
              No scores recorded for this difficulty yet
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Complete a typing test to claim the top spot.
            </p>
            <button
              type="button"
              onClick={onBackToPractice}
              className="mt-2 rounded-xl bg-[#FFD600] px-5 py-2.5 text-sm font-bold text-[#111827] cursor-pointer"
            >
              Start Typing Test
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3.5 pl-6 pr-3">RANK</th>
                  <th className="px-3 py-3.5">PLAYER</th>
                  <th className="px-3 py-3.5 text-right">HIGHEST WPM</th>
                  <th className="px-3 py-3.5 text-right">ACCURACY</th>
                  <th className="px-3 py-3.5">DIFFICULTY</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">TEST DATE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/70">
                {entries.map((entry) => {
                  const isFirst = entry.rank === 1;
                  const isSecond = entry.rank === 2;
                  const isThird = entry.rank === 3;

                  const rowBg = isFirst
                    ? 'bg-[#FFD600]/8 dark:bg-[#FFD600]/6'
                    : isSecond
                      ? 'bg-slate-100/70 dark:bg-slate-800/40'
                      : isThird
                        ? 'bg-amber-50/70 dark:bg-amber-950/20'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30';

                  return (
                    <tr
                      key={`${entry.rank}-${entry.playerName}-${entry.isDemo}`}
                      className={`transition-colors ${rowBg}`}
                    >
                      <td className="py-4 pl-6 pr-3 font-mono font-bold tabular-nums">
                        {isFirst ? (
                          <span className="inline-flex items-center gap-1.5 text-[#9B7500] dark:text-[#FFD600]">
                            <Trophy className="h-4 w-4" />
                            1
                          </span>
                        ) : isSecond ? (
                          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <Medal className="h-4 w-4" />
                            2
                          </span>
                        ) : isThird ? (
                          <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                            <Award className="h-4 w-4" />
                            3
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">{entry.rank}</span>
                        )}
                      </td>

                      <td className="px-3 py-4">
                        <span className="font-semibold text-[#111827] dark:text-white">
                          {entry.playerName}
                        </span>
                        {entry.isDemo && (
                          <span className="ml-2 text-xs font-medium text-slate-400 dark:text-slate-500">
                            · Demo
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-4 text-right font-mono text-base font-bold text-[#111827] tabular-nums dark:text-white">
                        {entry.highestWpm}
                        <span className="ml-1 text-xs font-medium text-slate-400 dark:text-slate-500">
                          WPM
                        </span>
                      </td>

                      <td className="px-3 py-4 text-right font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                        {entry.accuracy.toFixed(1)}%
                      </td>

                      <td className="px-3 py-4 text-slate-600 dark:text-slate-300">
                        {formatDifficulty(entry.difficulty)}
                        <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {entry.duration}s
                        </span>
                      </td>

                      <td className="py-4 pl-3 pr-6 text-right text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                        {formatShortDate(entry.completedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
