import type {
  Difficulty,
  DurationSeconds,
  HistoryStats,
  LeaderboardEntry,
  SavedResultRecord,
  SaveResultPayload,
  SaveResultResponse,
  TestSessionResponse,
} from '../shared/types.ts';

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    if (typeof data?.error === 'string' && data.error.trim().length > 0) {
      return data.error;
    }
  } catch {
    // Ignore parse error and use fallback
  }
  return fallback;
}

export async function createTestSession(
  difficulty: Difficulty,
  duration: DurationSeconds,
  excludePassageId?: string
): Promise<TestSessionResponse> {
  const res = await fetch('/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ difficulty, duration, excludePassageId }),
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not start a new typing session.'));
  }

  return (await res.json()) as TestSessionResponse;
}

export async function saveTestResult(payload: SaveResultPayload): Promise<SaveResultResponse> {
  const res = await fetch('/api/results', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to save your typing test result.'));
  }

  return (await res.json()) as SaveResultResponse;
}

export async function updateResultPlayerName(
  resultId: string,
  editToken: string,
  playerName: string
): Promise<SavedResultRecord> {
  const res = await fetch(`/api/results/${encodeURIComponent(resultId)}/player`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ editToken, playerName }),
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not update display name.'));
  }

  const data = (await res.json()) as { result: SavedResultRecord };
  return data.result;
}

export async function fetchTestHistory(
  difficulty?: Difficulty | 'all'
): Promise<{ results: SavedResultRecord[]; stats: HistoryStats }> {
  const query = difficulty && difficulty !== 'all' ? `?difficulty=${encodeURIComponent(difficulty)}` : '';
  const res = await fetch(`/api/results${query}`);

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not load test history.'));
  }

  return (await res.json()) as { results: SavedResultRecord[]; stats: HistoryStats };
}

export async function fetchLeaderboard(
  difficulty?: Difficulty | 'all'
): Promise<{ entries: LeaderboardEntry[] }> {
  const query = difficulty && difficulty !== 'all' ? `?difficulty=${encodeURIComponent(difficulty)}` : '';
  const res = await fetch(`/api/leaderboard${query}`);

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not load leaderboard.'));
  }

  return (await res.json()) as { entries: LeaderboardEntry[] };
}
