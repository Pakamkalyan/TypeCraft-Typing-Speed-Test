import { RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HistoryPage } from './components/HistoryPage.tsx';
import { LeaderboardPage } from './components/LeaderboardPage.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ResultsPanel } from './components/ResultsPanel.tsx';
import { StatsRow } from './components/StatsRow.tsx';
import { TypingArea } from './components/TypingArea.tsx';
import {
  createTestSession,
  saveTestResult,
  updateResultPlayerName,
} from './lib/api.ts';
import { soundEngine } from './lib/sound.ts';
import {
  DIFFICULTIES,
  DURATIONS,
  type AppView,
  type CompletionReason,
  type Difficulty,
  type DurationSeconds,
  type SavedResultRecord,
  type SaveResultPayload,
} from './shared/types.ts';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const STORAGE_KEYS = {
  darkMode: 'typecraft_dark_mode',
  soundEnabled: 'typecraft_sound_enabled',
  playerName: 'typecraft_player_name',
} as const;

interface FinalSummary {
  sessionId: string;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalMistakes: number;
  maxStreak: number;
  timeTakenSeconds: number;
  difficulty: Difficulty;
  duration: DurationSeconds;
  completionReason: CompletionReason;
}

export default function App() {
  // Preferences
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(STORAGE_KEYS.darkMode) === 'true';
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem(STORAGE_KEYS.soundEnabled);
    return saved === null ? true : saved === 'true';
  });
  const [playerName, setPlayerName] = useState<string>(() => {
    if (typeof window === 'undefined') return 'Guest Typist';
    return localStorage.getItem(STORAGE_KEYS.playerName) || 'Guest Typist';
  });

  // Navigation & selections
  const [activeView, setActiveView] = useState<AppView>('practice');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [duration, setDuration] = useState<DurationSeconds>(60);

  // Server session & passage
  const [sessionId, setSessionId] = useState<string>('');
  const [passageId, setPassageId] = useState<string>('');
  const [passage, setPassage] = useState<string>('');
  const [isLoadingSession, setIsLoadingSession] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Live test state
  const [typedText, setTypedText] = useState<string>('');
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(60);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [totalMistakes, setTotalMistakes] = useState<number>(0);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);

  // Completion & server save state
  const [finalSummary, setFinalSummary] = useState<FinalSummary | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | 'error'>('saving');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<SavedResultRecord | null>(null);
  const [editToken, setEditToken] = useState<string | null>(null);

  // Refs for accurate timers and duplicate prevention
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const startTimeMsRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const finishingRef = useRef<boolean>(false);
  const submittedSessionIdsRef = useRef<Set<string>>(new Set());
  const sessionRequestIdRef = useRef<number>(0);
  const passageIdRef = useRef<string>('');

  // Latest state refs for interval callback
  const typedTextRef = useRef<string>('');
  const passageRef = useRef<string>('');
  const totalMistakesRef = useRef<number>(0);
  const maxStreakRef = useRef<number>(0);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const playerNameRef = useRef<string>(playerName);
  const sessionIdRef = useRef<string>(sessionId);
  const difficultyRef = useRef<Difficulty>(difficulty);
  const durationRef = useRef<DurationSeconds>(duration);

  useEffect(() => { typedTextRef.current = typedText; }, [typedText]);
  useEffect(() => { passageRef.current = passage; }, [passage]);
  useEffect(() => { totalMistakesRef.current = totalMistakes; }, [totalMistakes]);
  useEffect(() => { maxStreakRef.current = maxStreak; }, [maxStreak]);
  useEffect(() => { soundEnabledRef.current = soundEnabled; }, [soundEnabled]);
  useEffect(() => { playerNameRef.current = playerName; }, [playerName]);
  useEffect(() => { sessionIdRef.current = sessionId; }, [sessionId]);
  useEffect(() => { difficultyRef.current = difficulty; }, [difficulty]);
  useEffect(() => { durationRef.current = duration; }, [duration]);
  useEffect(() => { passageIdRef.current = passageId; }, [passageId]);

  // Sync dark mode class with documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.darkMode, String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.soundEnabled, String(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.playerName, playerName);
  }, [playerName]);

  const clearTimer = useCallback(() => {
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  const submitResultToServer = useCallback(async (summary: FinalSummary) => {
    if (submittedSessionIdsRef.current.has(summary.sessionId)) {
      return;
    }
    submittedSessionIdsRef.current.add(summary.sessionId);

    setSaveStatus('saving');
    setSaveError(null);

    const payload: SaveResultPayload = {
      sessionId: summary.sessionId,
      playerName: playerNameRef.current,
      wpm: summary.wpm,
      rawWpm: summary.rawWpm,
      accuracy: summary.accuracy,
      correctChars: summary.correctChars,
      incorrectChars: summary.incorrectChars,
      totalMistakes: summary.totalMistakes,
      maxStreak: summary.maxStreak,
      timeTakenSeconds: summary.timeTakenSeconds,
      difficulty: summary.difficulty,
      duration: summary.duration,
      completionReason: summary.completionReason,
    };

    try {
      const res = await saveTestResult(payload);
      setSavedRecord(res.result);
      setEditToken(res.editToken);
      setSaveStatus('saved');
    } catch (err) {
      // Allow manual retry if the request failed with a transient error
      submittedSessionIdsRef.current.delete(summary.sessionId);
      setSaveStatus('error');
      setSaveError(err instanceof Error ? err.message : 'Unable to save result.');
    }
  }, []);

  const finishTest = useCallback(
    (reason: CompletionReason, overrideTypedText?: string) => {
      if (finishingRef.current) return;
      finishingRef.current = true;
      clearTimer();

      const activeTyped = overrideTypedText ?? typedTextRef.current;
      const targetPassage = passageRef.current;
      const targetDuration = durationRef.current;
      const targetDifficulty = difficultyRef.current;
      const activeSessionId = sessionIdRef.current;

      const startedAt = startTimeMsRef.current;
      const rawElapsed = startedAt ? (Date.now() - startedAt) / 1000 : targetDuration;
      const clampedElapsed = Math.max(
        0.5,
        Math.min(targetDuration, reason === 'time_expired' ? targetDuration : rawElapsed)
      );

      let correctChars = 0;
      let incorrectChars = 0;
      for (let i = 0; i < activeTyped.length; i++) {
        if (activeTyped[i] === targetPassage[i]) {
          correctChars++;
        } else {
          incorrectChars++;
        }
      }

      const minutes = clampedElapsed / 60;
      const netWpm = minutes > 0 ? Math.max(0, Math.round(correctChars / 5 / minutes)) : 0;
      const rawWpm = minutes > 0 ? Math.round(activeTyped.length / 5 / minutes) : 0;
      const accuracy =
        activeTyped.length > 0
          ? Math.round((correctChars / activeTyped.length) * 1000) / 10
          : 100;

      const summary: FinalSummary = {
        sessionId: activeSessionId,
        wpm: netWpm,
        rawWpm,
        accuracy,
        correctChars,
        incorrectChars,
        totalMistakes: totalMistakesRef.current,
        maxStreak: maxStreakRef.current,
        timeTakenSeconds: Math.round(clampedElapsed * 10) / 10,
        difficulty: targetDifficulty,
        duration: targetDuration,
        completionReason: reason,
      };

      setTimeRemaining(reason === 'time_expired' ? 0 : Math.max(0, targetDuration - clampedElapsed));
      setElapsedSeconds(clampedElapsed);
      setIsFinished(true);
      setFinalSummary(summary);

      if (soundEnabledRef.current) {
        soundEngine.playComplete();
      }

      void submitResultToServer(summary);
    },
    [clearTimer, submitResultToServer]
  );

  const startNewSession = useCallback(
    async (nextDifficulty: Difficulty, nextDuration: DurationSeconds, excludeId?: string) => {
      const requestId = ++sessionRequestIdRef.current;
      clearTimer();
      finishingRef.current = false;
      startTimeMsRef.current = null;

      setIsLoadingSession(true);
      setLoadError(null);
      setTypedText('');
      typedTextRef.current = '';
      setHasStarted(false);
      setIsFinished(false);
      setTimeRemaining(nextDuration);
      setElapsedSeconds(0);
      setTotalMistakes(0);
      totalMistakesRef.current = 0;
      setCurrentStreak(0);
      setMaxStreak(0);
      maxStreakRef.current = 0;
      setFinalSummary(null);
      setSavedRecord(null);
      setEditToken(null);
      setSaveStatus('saving');
      setSaveError(null);

      try {
        const session = await createTestSession(nextDifficulty, nextDuration, excludeId);
        if (requestId !== sessionRequestIdRef.current) return;
        setSessionId(session.sessionId);
        sessionIdRef.current = session.sessionId;
        setPassageId(session.passageId);
        setPassage(session.passage);
        passageRef.current = session.passage;
      } catch (err) {
        if (requestId !== sessionRequestIdRef.current) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to start a new test session.');
      } finally {
        if (requestId === sessionRequestIdRef.current) {
          setIsLoadingSession(false);
          window.setTimeout(() => {
            if (activeView === 'practice') {
              inputRef.current?.focus();
            }
          }, 40);
        }
      }
    },
    [clearTimer, activeView]
  );

  // Initial session load
  useEffect(() => {
    void startNewSession('medium', 60);
    return () => clearTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRestart = useCallback(() => {
    void startNewSession(difficulty, duration, passageIdRef.current || undefined);
  }, [difficulty, duration, startNewSession]);

  const handleSelectDifficulty = (nextDiff: Difficulty) => {
    if (nextDiff === difficulty && !isFinished) return;
    setDifficulty(nextDiff);
    void startNewSession(nextDiff, duration, passageIdRef.current || undefined);
  };

  const handleSelectDuration = (nextDur: DurationSeconds) => {
    if (nextDur === duration && !isFinished) return;
    setDuration(nextDur);
    void startNewSession(difficulty, nextDur, passageIdRef.current || undefined);
  };

  const startTimerIfNeeded = useCallback(() => {
    if (startTimeMsRef.current !== null) return;
    startTimeMsRef.current = Date.now();
    setHasStarted(true);

    timerIntervalRef.current = window.setInterval(() => {
      if (startTimeMsRef.current === null || finishingRef.current) return;
      const elapsed = (Date.now() - startTimeMsRef.current) / 1000;
      const remaining = Math.max(0, durationRef.current - elapsed);
      setElapsedSeconds(elapsed);
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        finishTest('time_expired');
      }
    }, 100);
  }, [finishTest]);

  const handleInputChange = useCallback(
    (nextValue: string) => {
      if (isFinished || isLoadingSession || loadError || !passage) return;

      const prevValue = typedTextRef.current;

      // Start timer on first character typed
      if (!hasStarted && nextValue.length > 0) {
        startTimerIfNeeded();
      }

      if (nextValue.length > prevValue.length) {
        // Character(s) added
        let addedMistakes = 0;
        let streakVal = currentStreak;
        let bestStreak = maxStreakRef.current;

        for (let i = prevValue.length; i < nextValue.length; i++) {
          const isMatch = nextValue[i] === passage[i];
          if (isMatch) {
            streakVal++;
            if (streakVal > bestStreak) bestStreak = streakVal;
          } else {
            addedMistakes++;
            streakVal = 0;
          }
        }

        if (addedMistakes > 0) {
          setTotalMistakes((prev) => prev + addedMistakes);
          totalMistakesRef.current += addedMistakes;
          if (soundEnabledRef.current) soundEngine.playError();
        } else if (soundEnabledRef.current) {
          soundEngine.playKeyPress();
        }

        setCurrentStreak(streakVal);
        setMaxStreak(bestStreak);
        maxStreakRef.current = bestStreak;
      } else if (nextValue.length < prevValue.length) {
        // Character deleted via backspace: recalculate active trailing streak
        let trailingStreak = 0;
        for (let i = nextValue.length - 1; i >= 0; i--) {
          if (nextValue[i] === passage[i]) {
            trailingStreak++;
          } else {
            break;
          }
        }
        setCurrentStreak(trailingStreak);
        if (soundEnabledRef.current) soundEngine.playKeyPress();
      }

      setTypedText(nextValue);
      typedTextRef.current = nextValue;

      if (nextValue.length >= passage.length) {
        finishTest('passage_completed', nextValue);
      }
    },
    [currentStreak, finishTest, hasStarted, isFinished, isLoadingSession, loadError, passage, startTimerIfNeeded]
  );

  // Keyboard shortcuts: Esc to restart, printable keys auto-focus typing area
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeView !== 'practice') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        handleRestart();
        return;
      }

      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (
        !isFinished &&
        !isLoadingSession &&
        !loadError &&
        activeTag !== 'input' &&
        activeTag !== 'textarea' &&
        activeTag !== 'button' &&
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, handleRestart, isFinished, isLoadingSession, loadError]);

  // Live computed metrics for the 5 statistics cards
  const liveMetrics = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === passage[i]) {
        correct++;
      } else {
        incorrect++;
      }
    }

    const minutes = elapsedSeconds / 60;
    const wpm = minutes > 0.01 ? Math.max(0, Math.round(correct / 5 / minutes)) : 0;
    const accuracy = typedText.length > 0 ? (correct / typedText.length) * 100 : 100;

    return {
      correct,
      incorrect,
      wpm: isFinished && finalSummary ? finalSummary.wpm : wpm,
      accuracy: isFinished && finalSummary ? finalSummary.accuracy : accuracy,
    };
  }, [elapsedSeconds, finalSummary, isFinished, passage, typedText]);

  const handleSavePlayerName = async (nextName: string) => {
    setPlayerName(nextName);
    if (savedRecord && editToken) {
      const updated = await updateResultPlayerName(savedRecord.id, editToken, nextName);
      setSavedRecord(updated);
    }
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    if (view === 'practice' && !isFinished) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFBFD] text-[#111827] transition-colors duration-200 dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-9 pb-14 sm:px-6 sm:pt-12 lg:px-8">
        {activeView === 'leaderboard' ? (
          <LeaderboardPage onBackToPractice={() => handleNavigate('practice')} />
        ) : activeView === 'history' ? (
          <HistoryPage onBackToPractice={() => handleNavigate('practice')} />
        ) : (
          <div className="space-y-8 sm:space-y-9">
            {/* Hero Section */}
            <section className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/50 bg-[#FFD600]/12 px-3.5 py-1 text-[11px] font-bold tracking-[0.09em] text-[#8F6D00] dark:border-[#FFD600]/30 dark:bg-[#FFD600]/10 dark:text-[#FFD600]">
                <span aria-hidden="true">✦</span>
                <span>DAILY CHALLENGE: ZEN MODE ACTIVE</span>
              </div>

              <h1 className="mt-5 text-[2.5rem] leading-[1.12] font-extrabold tracking-[-0.03em] text-[#111827] sm:text-[3.25rem] lg:text-[3.65rem] dark:text-white text-balance">
                Master the{' '}
                <span className="relative inline-block rounded-2xl bg-[#FFD600] px-3 py-0.5 text-[#111827] shadow-[0_6px_20px_rgba(255,214,0,0.32)]">
                  Art
                </span>{' '}
                of Typing
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-[0.98rem] leading-relaxed text-slate-600 sm:text-[1.06rem] dark:text-slate-400">
                Test your speed and precision with our premium, minimal typing experience.
                <br className="hidden sm:inline" />{' '}
                Challenge yourself and track your progress over time.
              </p>
            </section>

            {/* Difficulty & Timer Selection Panels */}
            <section
              aria-label="Test configuration"
              className="flex flex-col items-center justify-center gap-3.5 lg:flex-row lg:gap-6"
            >
              {/* DIFFICULTY */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <span className="text-[11px] font-bold tracking-[0.09em] text-slate-500 dark:text-slate-400">
                  DIFFICULTY
                </span>
                <div
                  role="group"
                  aria-label="Select difficulty"
                  className="inline-flex items-center gap-1 rounded-2xl border border-slate-200/90 bg-white p-1 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#111827]"
                >
                  {DIFFICULTIES.map((item) => {
                    const active = difficulty === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleSelectDifficulty(item)}
                        aria-pressed={active}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] ${
                          active
                            ? 'bg-[#FFD600] text-[#111827] shadow-sm'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                      >
                        {DIFFICULTY_LABELS[item]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TIME */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <span className="text-[11px] font-bold tracking-[0.09em] text-slate-500 dark:text-slate-400">
                  TIME
                </span>
                <div
                  role="group"
                  aria-label="Select test duration"
                  className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-slate-200/90 bg-white p-1 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#111827]"
                >
                  {DURATIONS.map((sec) => {
                    const active = duration === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => handleSelectDuration(sec)}
                        aria-pressed={active}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13CFE0] ${
                          active
                            ? 'bg-[#13CFE0] text-[#062026] shadow-sm'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                      >
                        {sec} Seconds
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 5 Live Statistics Cards */}
            <StatsRow
              wpm={liveMetrics.wpm}
              accuracy={liveMetrics.accuracy}
              timeRemaining={timeRemaining}
              totalDuration={duration}
              mistakes={liveMetrics.incorrect}
              streak={currentStreak}
              isRunning={hasStarted && !isFinished}
            />

            {/* Main Typing Test Area OR Completed Results Panel */}
            {isFinished && finalSummary ? (
              <ResultsPanel
                wpm={finalSummary.wpm}
                accuracy={finalSummary.accuracy}
                correctChars={finalSummary.correctChars}
                incorrectChars={finalSummary.incorrectChars}
                totalMistakes={finalSummary.totalMistakes}
                maxStreak={finalSummary.maxStreak}
                timeTakenSeconds={finalSummary.timeTakenSeconds}
                difficulty={finalSummary.difficulty}
                completionReason={finalSummary.completionReason}
                saveStatus={saveStatus}
                saveError={saveError}
                savedRecord={savedRecord}
                playerName={playerName}
                onSavePlayerName={handleSavePlayerName}
                onRetrySave={() => void submitResultToServer(finalSummary)}
                onTryAgain={handleRestart}
                onViewHistory={() => handleNavigate('history')}
              />
            ) : (
              <>
                <TypingArea
                  passage={passage}
                  typedText={typedText}
                  onInputChange={handleInputChange}
                  isLoading={isLoadingSession}
                  hasStarted={hasStarted}
                  isFinished={isFinished}
                  errorMessage={loadError}
                  onRetryLoad={() => void startNewSession(difficulty, duration)}
                  inputRef={inputRef}
                />

                {/* Restart Button & Keyboard Hint */}
                <div className="flex flex-col items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleRestart}
                    disabled={isLoadingSession}
                    className="group inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-[#111827] shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-150 hover:border-[#FFD600] hover:bg-[#FFD600] active:scale-[0.98] disabled:opacity-60 dark:border-slate-700 dark:bg-[#111827] dark:text-white dark:hover:border-[#FFD600] dark:hover:bg-[#FFD600] dark:hover:text-[#111827] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600]"
                  >
                    <RotateCcw
                      className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-180"
                      strokeWidth={2.3}
                    />
                    <span>Restart Test</span>
                  </button>

                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Tip: Press{' '}
                    <kbd className="mx-0.5 rounded-md border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      Esc
                    </kbd>{' '}
                    to quickly restart.
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* Clean minimal footer */}
      <footer className="border-t border-slate-200/70 py-6 dark:border-slate-800/70">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
          <span>TypeCraft — Master the Art of Typing</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('practice')}
              className="transition-colors hover:text-[#111827] dark:hover:text-white cursor-pointer"
            >
              Practice
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('leaderboard')}
              className="transition-colors hover:text-[#111827] dark:hover:text-white cursor-pointer"
            >
              Leaderboard
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('history')}
              className="transition-colors hover:text-[#111827] dark:hover:text-white cursor-pointer"
            >
              History
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
