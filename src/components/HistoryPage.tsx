import { ArrowLeft, History, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchTestHistory } from '../lib/api.ts';
import { formatDateTime, formatDifficulty, formatDurationLabel } from '../lib/format.ts';
import type { Difficulty, HistoryStats, SavedResultRecord } from '../shared/types.ts';

interface HistoryPageProps {
  onBackToPractice: () => void;
}

const FILTERS: ReadonlyArray<{ value: Difficulty | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

export function HistoryPage({ onBackToPractice }: HistoryPageProps) {
  const [filter, setFilter] = useState<Difficulty | 'all'>('all');
  const [results, setResults] = useState<SavedResultRecord[]>([]);
  const [stats, setStats] = useState<HistoryStats>({
    totalTests: 0,
    averageWpm: 0,
    bestWpm: 0,
    averageAccuracy: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async (selectedFilter: Difficulty | 'all') => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTestHistory(selectedFilter);
      setResults(data.results);
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load test history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory(filter);
  }, [filter, loadHistory]);

  // Reverse the latest 16 records chronologically for the compact WPM trend chart
  const trendItems = results.slice(0, 16).reverse();
  const maxTrendWpm = Math.max(40, ...trendItems.map((r) => r.wpm));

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
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#13CFE0]/15 text-[#0B8B96] dark:bg-[#13CFE0]/15 dark:text-[#13CFE0]">
              <History className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl dark:text-white">
                Test History
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Review your saved typing sessions and progress over time.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === item.value
                    ? 'bg-[#13CFE0] text-[#062026] shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void loadHistory(filter)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#111827] dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            aria-label="Refresh history"
            title="Refresh history"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
          <div className="text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
            TOTAL TESTS
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[#111827] tabular-nums dark:text-white">
            {stats.totalTests}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
          <div className="text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
            AVERAGE WPM
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[#111827] tabular-nums dark:text-white">
            {stats.averageWpm}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
          <div className="text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
            BEST WPM
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[#9B7500] tabular-nums dark:text-[#FFD600]">
            {stats.bestWpm}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
          <div className="text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
            AVG ACCURACY
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
            {stats.totalTests > 0 ? `${stats.averageAccuracy.toFixed(1)}%` : '—'}
          </div>
        </div>
      </div>

      {/* Compact WPM trend bar visualization */}
      {trendItems.length >= 2 && !loading && !error && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#111827] dark:text-white">
              Recent Speed Trend
            </h2>
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              Last {trendItems.length} sessions (WPM)
            </span>
          </div>
          <div className="flex h-32 items-end gap-2 sm:gap-3" role="img" aria-label="Recent WPM speed trend bars">
            {trendItems.map((item) => {
              const heightPct = Math.max(12, Math.round((item.wpm / maxTrendWpm) * 100));
              return (
                <div key={item.id} className="group flex flex-1 flex-col items-center justify-end gap-1.5 h-full">
                  <span className="font-mono text-[10px] font-bold text-slate-500 opacity-80 transition-opacity group-hover:opacity-100 tabular-nums dark:text-slate-400">
                    {item.wpm}
                  </span>
                  <div
                    className="w-full max-w-[36px] rounded-t-lg bg-[#FFD600]/80 transition-all duration-200 group-hover:bg-[#13CFE0] dark:bg-[#FFD600]/70 dark:group-hover:bg-[#13CFE0]"
                    style={{ height: `${heightPct}%` }}
                    title={`${item.wpm} WPM · ${item.accuracy}% · ${formatDifficulty(item.difficulty)}`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* History Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_6px_28px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
        {loading ? (
          <div className="divide-y divide-slate-100 p-4 dark:divide-slate-800/80">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 py-4 animate-pulse">
                <div className="h-5 w-36 rounded-md bg-slate-100 dark:bg-slate-800" />
                <div className="h-5 w-16 rounded-md bg-slate-100 dark:bg-slate-800" />
                <div className="h-5 w-16 rounded-md bg-slate-100 dark:bg-slate-800" />
                <div className="h-5 w-20 rounded-md bg-slate-100 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>
            <button
              type="button"
              onClick={() => void loadHistory(filter)}
              className="rounded-xl bg-[#FFD600] px-4 py-2 text-xs font-bold text-[#111827] cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <p className="text-base font-bold text-[#111827] dark:text-white">
              No completed tests yet
            </p>
            <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Finish a typing speed test and your official timestamped results will appear here automatically.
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
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3.5 pl-6 pr-3">DATE & TIME</th>
                  <th className="px-3 py-3.5 text-right">WPM</th>
                  <th className="px-3 py-3.5 text-right">ACCURACY</th>
                  <th className="px-3 py-3.5">DIFFICULTY</th>
                  <th className="px-3 py-3.5 text-right">DURATION</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">CHARS (OK / ERR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/70">
                {results.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="py-4 pl-6 pr-3 text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">
                      {formatDateTime(item.completedAt)}
                    </td>

                    <td className="px-3 py-4 text-right font-mono text-base font-bold text-[#111827] tabular-nums dark:text-white">
                      {item.wpm}
                    </td>

                    <td className="px-3 py-4 text-right font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                      {item.accuracy.toFixed(1)}%
                    </td>

                    <td className="px-3 py-4 font-medium text-slate-700 dark:text-slate-300">
                      {formatDifficulty(item.difficulty)}
                    </td>

                    <td className="px-3 py-4 text-right font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                      {formatDurationLabel(item.duration)}
                    </td>

                    <td className="py-4 pl-3 pr-6 text-right font-mono text-xs tabular-nums">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {item.correctChars}
                      </span>
                      <span className="mx-1 text-slate-300 dark:text-slate-600">/</span>
                      <span className="font-semibold text-rose-600 dark:text-rose-400">
                        {item.incorrectChars}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
