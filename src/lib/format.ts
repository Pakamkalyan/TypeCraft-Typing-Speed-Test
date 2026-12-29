import type { Difficulty } from '../shared/types.ts';

export function formatDifficulty(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'easy':
      return 'Easy';
    case 'medium':
      return 'Medium';
    case 'hard':
      return 'Hard';
  }
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatDurationLabel(seconds: number): string {
  return `${seconds}s`;
}

export function buildShareSummary(params: {
  wpm: number;
  accuracy: number;
  difficulty: Difficulty;
  timeTakenSeconds: number;
  mistakes: number;
}): string {
  return `TypeCraft Result: ${params.wpm} WPM | ${params.accuracy}% Accuracy | ${formatDifficulty(params.difficulty)} | ${params.timeTakenSeconds}s | ${params.mistakes} Mistakes — Master the Art of Typing.`;
}
