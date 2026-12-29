import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { pickRandomPassage } from './src/shared/passages.ts';
import {
  DIFFICULTIES,
  DURATIONS,
  type CompletionReason,
  type Difficulty,
  type DurationSeconds,
  type LeaderboardEntry,
  type SavedResultRecord,
} from './src/shared/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Safe confined storage directory inside workspace root
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'typecraft-store.json');

interface ActiveSession {
  sessionId: string;
  passageId: string;
  difficulty: Difficulty;
  duration: DurationSeconds;
  issuedAtMs: number;
  used: boolean;
}

interface StoredRecord extends SavedResultRecord {
  editTokenHash?: string;
  sessionId?: string;
}

interface PersistedStore {
  results: StoredRecord[];
  usedSessionIds: string[];
}

// Clearly labelled demo showcase records so the leaderboard is immediately legible
// without fabricating real-world rankings.
const INITIAL_DEMO_RESULTS: StoredRecord[] = [
  {
    id: 'demo-elena',
    playerName: 'Elena Vance',
    wpm: 118,
    rawWpm: 121,
    accuracy: 98.4,
    correctChars: 590,
    incorrectChars: 9,
    totalMistakes: 9,
    maxStreak: 142,
    timeTakenSeconds: 60,
    difficulty: 'hard',
    duration: 60,
    completionReason: 'time_expired',
    completedAt: '2026-12-20T14:22:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-marcus',
    playerName: 'Marcus Chen',
    wpm: 109,
    rawWpm: 112,
    accuracy: 97.6,
    correctChars: 545,
    incorrectChars: 13,
    totalMistakes: 13,
    maxStreak: 98,
    timeTakenSeconds: 60,
    difficulty: 'medium',
    duration: 60,
    completionReason: 'time_expired',
    completedAt: '2026-12-22T09:15:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-priya',
    playerName: 'Priya Nair',
    wpm: 102,
    rawWpm: 104,
    accuracy: 99.1,
    correctChars: 255,
    incorrectChars: 2,
    totalMistakes: 2,
    maxStreak: 116,
    timeTakenSeconds: 30,
    difficulty: 'easy',
    duration: 30,
    completionReason: 'time_expired',
    completedAt: '2026-12-24T18:40:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-david',
    playerName: 'David Park',
    wpm: 94,
    rawWpm: 98,
    accuracy: 96.2,
    correctChars: 470,
    incorrectChars: 18,
    totalMistakes: 18,
    maxStreak: 67,
    timeTakenSeconds: 60,
    difficulty: 'hard',
    duration: 60,
    completionReason: 'time_expired',
    completedAt: '2026-12-25T11:05:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-sofia',
    playerName: 'Sofia Morales',
    wpm: 86,
    rawWpm: 89,
    accuracy: 97.8,
    correctChars: 215,
    incorrectChars: 5,
    totalMistakes: 5,
    maxStreak: 81,
    timeTakenSeconds: 30,
    difficulty: 'medium',
    duration: 30,
    completionReason: 'time_expired',
    completedAt: '2026-12-26T16:30:00.000Z',
    isDemo: true,
  },
];

// In-memory active sessions map (short-lived, bounded)
const activeSessions = new Map<string, ActiveSession>();
const MAX_ACTIVE_SESSIONS = 2000;

function ensureStoreFile(): void {
  if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const initial: PersistedStore = {
      results: [...INITIAL_DEMO_RESULTS],
      usedSessionIds: [],
    };
    writeStore(initial);
  }
}

function readStore(): PersistedStore {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const results = Array.isArray(parsed.results) ? parsed.results : [...INITIAL_DEMO_RESULTS];
    const usedSessionIds = Array.isArray(parsed.usedSessionIds) ? parsed.usedSessionIds : [];
    return { results, usedSessionIds };
  } catch (err) {
    console.error('Failed to read store file, resetting:', err);
    const fallback: PersistedStore = {
      results: [...INITIAL_DEMO_RESULTS],
      usedSessionIds: [],
    };
    writeStore(fallback);
    return fallback;
  }
}

function writeStore(store: PersistedStore): void {
  if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = path.resolve(DATA_DIR, `typecraft-store.${crypto.randomUUID()}.tmp`);
  if (!tmpFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp store path');
  }
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpFile, STORE_FILE);
}

function toPublicRecord(rec: StoredRecord): SavedResultRecord {
  return {
    id: rec.id,
    playerName: rec.playerName,
    wpm: rec.wpm,
    rawWpm: rec.rawWpm,
    accuracy: rec.accuracy,
    correctChars: rec.correctChars,
    incorrectChars: rec.incorrectChars,
    totalMistakes: rec.totalMistakes,
    maxStreak: rec.maxStreak,
    timeTakenSeconds: rec.timeTakenSeconds,
    difficulty: rec.difficulty,
    duration: rec.duration,
    completionReason: rec.completionReason,
    completedAt: rec.completedAt,
    isDemo: Boolean(rec.isDemo),
  };
}

function isValidDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value);
}

function isValidDuration(value: unknown): value is DurationSeconds {
  return typeof value === 'number' && Number.isInteger(value) && (DURATIONS as readonly number[]).includes(value);
}

function isValidCompletionReason(value: unknown): value is CompletionReason {
  return value === 'time_expired' || value === 'passage_completed';
}

function sanitizePlayerName(value: unknown): string {
  if (typeof value !== 'string') return 'Guest Typist';
  const cleaned = value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 32);
  return cleaned.length > 0 ? cleaned : 'Guest Typist';
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function tokensMatch(token: string, expectedHash: string): boolean {
  const actualBuf = Buffer.from(hashToken(token), 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function pruneOldSessions(): void {
  if (activeSessions.size <= MAX_ACTIVE_SESSIONS) return;
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [id, session] of activeSessions.entries()) {
    if (session.issuedAtMs < cutoff || session.used) {
      activeSessions.delete(id);
    }
  }
}

async function startServer(): Promise<void> {
  ensureStoreFile();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Minimal security headers for API responses
  app.use('/api', (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, serverTime: new Date().toISOString() });
  });

  // Start a new test session with a server-issued ID & random passage
  app.post('/api/sessions', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const difficulty = isValidDifficulty(body?.difficulty) ? body.difficulty : 'medium';
    const duration = isValidDuration(body?.duration) ? body.duration : 60;
    const excludeId = typeof body?.excludePassageId === 'string' ? body.excludePassageId.slice(0, 40) : undefined;

    pruneOldSessions();

    const passage = pickRandomPassage(difficulty, excludeId);
    const sessionId = crypto.randomUUID();
    const issuedAtMs = Date.now();

    activeSessions.set(sessionId, {
      sessionId,
      passageId: passage.id,
      difficulty,
      duration,
      issuedAtMs,
      used: false,
    });

    res.status(201).json({
      sessionId,
      passageId: passage.id,
      passage: passage.text,
      difficulty,
      duration,
      issuedAt: new Date(issuedAtMs).toISOString(),
    });
  });

  // Save a completed typing test result (NEVER accepts or stores typed text)
  app.post('/api/results', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;

    const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
    if (!sessionId || sessionId.length > 80) {
      res.status(400).json({ error: 'A valid test session is required.' });
      return;
    }

    const store = readStore();

    // Prevent duplicate result submissions
    if (store.usedSessionIds.includes(sessionId)) {
      res.status(409).json({ error: 'This test result has already been saved.' });
      return;
    }

    const session = activeSessions.get(sessionId);
    if (!session) {
      res.status(404).json({ error: 'Test session expired or not found. Please start a new test.' });
      return;
    }
    if (session.used) {
      res.status(409).json({ error: 'This test result has already been saved.' });
      return;
    }

    const {
      wpm,
      rawWpm,
      accuracy,
      correctChars,
      incorrectChars,
      totalMistakes,
      maxStreak,
      timeTakenSeconds,
      completionReason,
    } = body;

    if (
      typeof wpm !== 'number' || !Number.isFinite(wpm) || wpm < 0 || wpm > 400 ||
      typeof rawWpm !== 'number' || !Number.isFinite(rawWpm) || rawWpm < 0 || rawWpm > 500 ||
      typeof accuracy !== 'number' || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100 ||
      typeof correctChars !== 'number' || !Number.isInteger(correctChars) || correctChars < 0 || correctChars > 20000 ||
      typeof incorrectChars !== 'number' || !Number.isInteger(incorrectChars) || incorrectChars < 0 || incorrectChars > 20000 ||
      typeof totalMistakes !== 'number' || !Number.isInteger(totalMistakes) || totalMistakes < 0 || totalMistakes > 50000 ||
      typeof maxStreak !== 'number' || !Number.isInteger(maxStreak) || maxStreak < 0 || maxStreak > 20000 ||
      typeof timeTakenSeconds !== 'number' || !Number.isFinite(timeTakenSeconds) || timeTakenSeconds <= 0 || timeTakenSeconds > session.duration + 5 ||
      !isValidCompletionReason(completionReason)
    ) {
      res.status(400).json({ error: 'Invalid test statistics submitted.' });
      return;
    }

    // Official completion timestamp generated exclusively by the server
    const serverNowMs = Date.now();
    const serverElapsedSeconds = (serverNowMs - session.issuedAtMs) / 1000;
    if (timeTakenSeconds > serverElapsedSeconds + 5) {
      res.status(400).json({ error: 'Reported test duration exceeds server session time.' });
      return;
    }

    const completedAt = new Date(serverNowMs).toISOString();
    const editToken = crypto.randomBytes(24).toString('hex');
    const resultId = crypto.randomUUID();
    const playerName = sanitizePlayerName(body.playerName);

    const newRecord: StoredRecord = {
      id: resultId,
      sessionId,
      editTokenHash: hashToken(editToken),
      playerName,
      wpm: Math.round(wpm),
      rawWpm: Math.round(rawWpm),
      accuracy: Math.round(accuracy * 10) / 10,
      correctChars,
      incorrectChars,
      totalMistakes,
      maxStreak,
      timeTakenSeconds: Math.round(timeTakenSeconds * 10) / 10,
      difficulty: session.difficulty,
      duration: session.duration,
      completionReason,
      completedAt,
      isDemo: false,
    };

    session.used = true;
    activeSessions.delete(sessionId);

    store.results.unshift(newRecord);
    store.usedSessionIds.push(sessionId);
    // Keep usedSessionIds bounded to last 5000 entries
    if (store.usedSessionIds.length > 5000) {
      store.usedSessionIds = store.usedSessionIds.slice(-5000);
    }

    try {
      writeStore(store);
    } catch (err) {
      console.error('Failed to persist test result:', err);
      res.status(500).json({ error: 'Unable to save test result right now. Please retry.' });
      return;
    }

    res.status(201).json({
      result: toPublicRecord(newRecord),
      editToken,
      message: 'Result saved with official server timestamp.',
    });
  });

  // Update player display name for a just-submitted result (authorized via editToken)
  app.patch('/api/results/:id/player', (req: Request, res: Response) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const body = req.body as Record<string, unknown>;
    const editToken = typeof body?.editToken === 'string' ? body.editToken : '';
    const playerName = sanitizePlayerName(body?.playerName);

    if (!id || !editToken) {
      res.status(400).json({ error: 'Missing required update fields.' });
      return;
    }

    const store = readStore();
    const record = store.results.find((r) => r.id === id && !r.isDemo);
    if (!record || !record.editTokenHash) {
      res.status(404).json({ error: 'Result not found.' });
      return;
    }

    if (!tokensMatch(editToken, record.editTokenHash)) {
      res.status(403).json({ error: 'Not authorized to update this result.' });
      return;
    }

    record.playerName = playerName;

    try {
      writeStore(store);
    } catch (err) {
      console.error('Failed to update player name:', err);
      res.status(500).json({ error: 'Unable to update display name.' });
      return;
    }

    res.json({ result: toPublicRecord(record) });
  });

  // Fetch saved test history (user results only, sorted newest first)
  app.get('/api/results', (req: Request, res: Response) => {
    const difficultyFilter = req.query.difficulty;
    const rawLimit = Number(req.query.limit);
    const limit = Number.isInteger(rawLimit) && rawLimit > 0 && rawLimit <= 200 ? rawLimit : 100;

    const store = readStore();
    let userResults = store.results.filter((r) => !r.isDemo);

    if (isValidDifficulty(difficultyFilter)) {
      userResults = userResults.filter((r) => r.difficulty === difficultyFilter);
    }

    userResults.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

    const totalTests = userResults.length;
    const averageWpm = totalTests > 0
      ? Math.round(userResults.reduce((acc, r) => acc + r.wpm, 0) / totalTests)
      : 0;
    const bestWpm = totalTests > 0
      ? Math.max(...userResults.map((r) => r.wpm))
      : 0;
    const averageAccuracy = totalTests > 0
      ? Math.round((userResults.reduce((acc, r) => acc + r.accuracy, 0) / totalTests) * 10) / 10
      : 0;

    res.json({
      results: userResults.slice(0, limit).map(toPublicRecord),
      stats: {
        totalTests,
        averageWpm,
        bestWpm,
        averageAccuracy,
      },
    });
  });

  // Fetch leaderboard (highest WPM per player, clearly marking demo entries)
  app.get('/api/leaderboard', (req: Request, res: Response) => {
    const difficultyFilter = req.query.difficulty;
    const store = readStore();
    let rows = [...store.results];

    if (isValidDifficulty(difficultyFilter)) {
      rows = rows.filter((r) => r.difficulty === difficultyFilter);
    }

    // Group by playerName + isDemo so user scores never collide with demo placeholders
    const bestByPlayer = new Map<string, StoredRecord>();
    for (const row of rows) {
      const key = `${row.isDemo ? 'demo' : 'user'}:${row.playerName.toLowerCase()}`;
      const existing = bestByPlayer.get(key);
      if (
        !existing ||
        row.wpm > existing.wpm ||
        (row.wpm === existing.wpm && row.accuracy > existing.accuracy)
      ) {
        bestByPlayer.set(key, row);
      }
    }

    const sorted = Array.from(bestByPlayer.values()).sort((a, b) => {
      if (b.wpm !== a.wpm) return b.wpm - a.wpm;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
    });

    const entries: LeaderboardEntry[] = sorted.slice(0, 50).map((row, idx) => ({
      rank: idx + 1,
      playerName: row.playerName,
      highestWpm: row.wpm,
      accuracy: row.accuracy,
      difficulty: row.difficulty,
      duration: row.duration,
      completedAt: row.completedAt,
      isDemo: Boolean(row.isDemo),
    }));

    res.json({ entries });
  });

  // Unknown API routes return clean JSON 404
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TypeCraft server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
