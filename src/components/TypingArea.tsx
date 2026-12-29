import { useEffect, useMemo, useRef, useState } from 'react';

interface TypingAreaProps {
  passage: string;
  typedText: string;
  onInputChange: (nextValue: string) => void;
  isLoading: boolean;
  hasStarted: boolean;
  isFinished: boolean;
  errorMessage: string | null;
  onRetryLoad: () => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

export function TypingArea({
  passage,
  typedText,
  onInputChange,
  isLoading,
  hasStarted,
  isFinished,
  errorMessage,
  onRetryLoad,
  inputRef,
}: TypingAreaProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeCharRef = useRef<HTMLSpanElement | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const chars = useMemo(() => passage.split(''), [passage]);
  const progressPct = passage.length > 0 ? Math.min(100, (typedText.length / passage.length) * 100) : 0;

  // Keep active cursor smoothly visible inside the typing viewport
  useEffect(() => {
    const container = scrollContainerRef.current;
    const activeEl = activeCharRef.current;
    if (!container || !activeEl) return;

    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    const relativeTop = activeRect.top - containerRect.top + container.scrollTop;
    const targetScrollTop = relativeTop - container.clientHeight * 0.42;

    if (activeRect.bottom > containerRect.bottom - 38 || activeRect.top < containerRect.top + 16) {
      container.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: 'smooth',
      });
    }
  }, [typedText.length, passage]);

  // Reset scroll to top when a fresh passage loads
  useEffect(() => {
    if (scrollContainerRef.current && typedText.length === 0) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [passage, typedText.length]);

  const handleContainerClick = () => {
    if (!isFinished && !isLoading && inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <section
      aria-label="Typing test area"
      onClick={handleContainerClick}
      className={`group relative overflow-hidden rounded-3xl border bg-white shadow-[0_8px_36px_rgba(15,23,42,0.05)] transition-all duration-200 dark:bg-[#111827] dark:shadow-[0_8px_36px_rgba(0,0,0,0.28)] cursor-text ${
        isFocused && !isFinished
          ? 'border-[#FFD600] ring-4 ring-[#FFD600]/15 dark:border-[#FFD600]/80 dark:ring-[#FFD600]/10'
          : 'border-slate-200/90 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
      }`}
    >
      {/* Subtle passage progress bar along the top edge */}
      <div className="h-[3px] w-full bg-slate-100 dark:bg-slate-800/80">
        <div
          className="h-full bg-[#FFD600] transition-all duration-150 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Subtle instruction bar before typing begins */}
      <div className="flex min-h-[2.75rem] items-center justify-between gap-4 border-b border-slate-100 px-6 py-2.5 sm:px-9 dark:border-slate-800/80">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {isLoading
            ? 'Loading passage...'
            : errorMessage
              ? 'Unable to load passage.'
              : !hasStarted
                ? 'Click here or start typing to begin...'
                : `Progress: ${typedText.length} / ${passage.length} characters`}
        </p>
        {!isLoading && !errorMessage && passage.length > 0 && (
          <span className="font-mono text-xs font-medium text-slate-400 tabular-nums dark:text-slate-500">
            {Math.round(progressPct)}%
          </span>
        )}
      </div>

      {/* Hidden accessible input layered over the area so desktop & mobile keyboards work naturally */}
      <textarea
        ref={inputRef}
        value={typedText}
        onChange={(e) => {
          if (isLoading || isFinished || errorMessage) return;
          // Prevent typing beyond passage length and disallow newline injection
          const cleaned = e.target.value.replace(/\r?\n/g, ' ');
          if (cleaned.length <= passage.length) {
            onInputChange(cleaned);
          } else {
            onInputChange(cleaned.slice(0, passage.length));
          }
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onPaste={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === 'Tab' || e.key === 'Enter') {
            e.preventDefault();
          }
        }}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Type the displayed passage here"
        disabled={isLoading || isFinished || Boolean(errorMessage)}
        className="absolute inset-0 z-10 h-full w-full resize-none opacity-0 cursor-text"
      />

      {/* Rendered passage viewport */}
      <div
        ref={scrollContainerRef}
        className="tc-scroll relative max-h-[260px] min-h-[190px] overflow-y-auto px-6 py-7 sm:max-h-[300px] sm:min-h-[220px] sm:px-9 sm:py-9 select-none"
      >
        {isLoading ? (
          <div className="space-y-4 animate-pulse" aria-hidden="true">
            <div className="h-6 w-11/12 rounded-lg bg-slate-100 dark:bg-slate-800" />
            <div className="h-6 w-full rounded-lg bg-slate-100 dark:bg-slate-800" />
            <div className="h-6 w-10/12 rounded-lg bg-slate-100 dark:bg-slate-800" />
            <div className="h-6 w-9/12 rounded-lg bg-slate-100 dark:bg-slate-800" />
          </div>
        ) : errorMessage ? (
          <div className="relative z-20 flex flex-col items-center justify-center gap-3 py-8 text-center">
            <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{errorMessage}</p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRetryLoad();
              }}
              className="rounded-xl bg-[#FFD600] px-4 py-2 text-xs font-bold text-[#111827] transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="font-mono text-[1.2rem] leading-[1.85] tracking-[0.01em] sm:text-[1.4rem] sm:leading-[1.9] break-words whitespace-pre-wrap">
            {chars.map((char, idx) => {
              const isTyped = idx < typedText.length;
              const isCurrent = idx === typedText.length && !isFinished;
              const isCorrect = isTyped && typedText[idx] === char;
              const isWrong = isTyped && typedText[idx] !== char;

              let charClass = 'text-slate-400 dark:text-slate-500';
              if (isCorrect) {
                charClass = 'text-emerald-600 dark:text-emerald-400';
              } else if (isWrong) {
                charClass =
                  char === ' '
                    ? 'bg-rose-500/25 text-rose-600 dark:bg-rose-500/35 dark:text-rose-300 rounded-[3px]'
                    : 'text-rose-600 bg-rose-500/12 dark:text-rose-400 dark:bg-rose-500/20 underline decoration-rose-500/70 decoration-2 underline-offset-4 rounded-[3px]';
              } else if (isCurrent) {
                charClass =
                  'bg-[#FFD600]/28 text-[#111827] dark:bg-[#FFD600]/25 dark:text-white rounded-[3px]';
              }

              return (
                <span
                  key={idx}
                  ref={isCurrent ? activeCharRef : undefined}
                  className={`relative inline transition-colors duration-75 ${charClass}`}
                >
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="tc-caret pointer-events-none absolute -left-[1px] top-[0.12em] bottom-[0.12em] w-[2.5px] rounded-full bg-[#E6B800] dark:bg-[#FFD600]"
                    />
                  )}
                  {char}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Subtle pause/focus hint overlay when user clicks away mid-test */}
      {hasStarted && !isFinished && !isFocused && !isLoading && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <span className="rounded-lg bg-[#111827]/90 px-3 py-1 text-xs font-medium text-white shadow-sm dark:bg-slate-800/95 dark:text-slate-100">
            Click inside to resume typing
          </span>
        </div>
      )}
    </section>
  );
}
