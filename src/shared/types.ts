export type Difficulty = 'easy' | 'medium' | 'hard';

export type DurationSeconds = 15 | 30 | 60 | 120;

export type CompletionReason = 'time_expired' | 'passage_completed';

export type AppView = 'practice' | 'leaderboard' | 'history';

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'] as const;
export const DURATIONS: readonly DurationSeconds[] = [15, 30, 60, 120] as const;

export interface TestSessionResponse {
  sessionId: string;
  passageId: string;
  passage: string;
  difficulty: Difficulty;
  duration: DurationSeconds;
  issuedAt: string;
}

export interface SaveResultPayload {
  sessionId: string;
  playerName: string;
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

export interface SavedResultRecord {
  id: string;
  playerName: string;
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
  completedAt: string;
  isDemo: boolean;
}

export interface SaveResultResponse {
  result: SavedResultRecord;
  editToken: string;
  message: string;
}

export interface LeaderboardEntry {
  rank: number;
  playerName: string;
  highestWpm: number;
  accuracy: number;
  difficulty: Difficulty;
  duration: DurationSeconds;
  completedAt: string;
  isDemo: boolean;
}

export interface HistoryStats {
  totalTests: number;
  averageWpm: number;
  bestWpm: number;
  averageAccuracy: number;
}
