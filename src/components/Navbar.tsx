import { History, Keyboard, Moon, Sun, Trophy, Volume2, VolumeX } from 'lucide-react';
import type { AppView } from '../shared/types.ts';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function Navbar({
  activeView,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  soundEnabled,
  onToggleSound,
}: NavbarProps) {
  return (
    <header className="w-full border-b border-slate-200/80 bg-[#FAFBFD]/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B1120]/90 sticky top-0 z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Left: Yellow circular keyboard logo + Brand name */}
        <button
          type="button"
          onClick={() => onNavigate('practice')}
          className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="TypeCraft Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFD600] text-[#111827] shadow-sm transition-transform duration-150 group-hover:scale-105">
            <Keyboard className="h-[18px] w-[18px]" strokeWidth={2.3} />
          </span>
          <span className="text-[1.15rem] font-extrabold tracking-tight text-[#111827] dark:text-white">
            TypeCraft
          </span>
        </button>

        {/* Right: Dark mode, Sound, Leaderboard, History */}
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main navigation">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] shrink-0 cursor-pointer"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] shrink-0 cursor-pointer"
            title={soundEnabled ? 'Mute typing sounds' : 'Enable typing sounds'}
            aria-label={soundEnabled ? 'Mute typing sounds' : 'Enable typing sounds'}
          >
            {soundEnabled ? <Volume2 className="h-[18px] w-[18px]" /> : <VolumeX className="h-[18px] w-[18px] text-slate-400" />}
          </button>

          <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700/80 hidden sm:inline-block" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onNavigate('leaderboard')}
            className={`flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] ${
              activeView === 'leaderboard'
                ? 'bg-[#FFD600]/20 text-[#111827] dark:bg-[#FFD600]/20 dark:text-[#FFD600]'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
            aria-current={activeView === 'leaderboard' ? 'page' : undefined}
          >
            <Trophy className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Leaderboard</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className={`flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] ${
              activeView === 'history'
                ? 'bg-[#13CFE0]/20 text-[#0B2D36] dark:bg-[#13CFE0]/20 dark:text-[#13CFE0]'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
            aria-current={activeView === 'history' ? 'page' : undefined}
          >
            <History className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">History</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
