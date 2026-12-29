import { AlertCircle, Flame, Target, Timer, Zap } from 'lucide-react';

interface StatsRowProps {
  wpm: number;
  accuracy: number;
  timeRemaining: number;
  totalDuration: number;
  mistakes: number;
  streak: number;
  isRunning: boolean;
}

export function StatsRow({
  wpm,
  accuracy,
  timeRemaining,
  totalDuration,
  mistakes,
  streak,
  isRunning,
}: StatsRowProps) {
  const timeProgress = totalDuration > 0 ? Math.max(0, Math.min(100, (timeRemaining / totalDuration) * 100)) : 0;
  const isLowTime = isRunning && timeRemaining <= 5;

  return (
    <section
      aria-label="Live typing statistics"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4"
    >
      {/* CARD 1 - SPEED */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] transition-colors dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
            SPEED
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFD600]/20 text-[#B48800] dark:bg-[#FFD600]/15 dark:text-[#FFD600]">
            <Zap className="h-4 w-4" strokeWidth={2.2} />
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="font-mono text-3xl font-bold tracking-tight text-[#111827] tabular-nums dark:text-white">
            {wpm}
          </span>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">WPM</span>
        </div>
      </div>

      {/* CARD 2 - ACCURACY */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] transition-colors dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
            ACCURACY
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Target className="h-4 w-4" strokeWidth={2.2} />
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1">
          <span className="font-mono text-3xl font-bold tracking-tight text-[#111827] tabular-nums dark:text-white">
            {Math.round(accuracy)}
          </span>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">%</span>
        </div>
      </div>

      {/* CARD 3 - TIME */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] transition-colors dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
            TIME
          </span>
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
              isLowTime
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : 'bg-[#13CFE0]/15 text-[#0B8B96] dark:bg-[#13CFE0]/15 dark:text-[#13CFE0]'
            }`}
          >
            <Timer className="h-4 w-4" strokeWidth={2.2} />
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1">
          <span
            className={`font-mono text-3xl font-bold tracking-tight tabular-nums transition-colors ${
              isLowTime
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[#111827] dark:text-white'
            }`}
          >
            {Math.max(0, Math.ceil(timeRemaining))}
          </span>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">s</span>
        </div>
        {/* Animated countdown progress rail */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full transition-all duration-300 ease-linear ${
              isLowTime ? 'bg-rose-500' : 'bg-[#13CFE0]'
            }`}
            style={{ width: `${timeProgress}%` }}
          />
        </div>
      </div>

      {/* CARD 4 - MISTAKES */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] transition-colors dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
            MISTAKES
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/12 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <AlertCircle className="h-4 w-4" strokeWidth={2.2} />
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span
            className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${
              mistakes > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#111827] dark:text-white'
            }`}
          >
            {mistakes}
          </span>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">ERR</span>
        </div>
      </div>

      {/* CARD 5 - STREAK */}
      <div className="relative col-span-2 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] transition-colors sm:col-span-1 dark:border-slate-800 dark:bg-[#111827] dark:shadow-none">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-[0.08em] text-slate-500 dark:text-slate-400">
            STREAK
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/12 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
            <Flame className="h-4 w-4" strokeWidth={2.2} />
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="font-mono text-3xl font-bold tracking-tight text-[#111827] tabular-nums dark:text-white">
            {streak}
          </span>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">CHAR</span>
        </div>
      </div>
    </section>
  );
}
