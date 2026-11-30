// Storage boundary for user-created games. The prototype keeps games on this device
// (no account, no personal data). A Supabase-backed repository can implement the same
// interface later; see docs/supabase-architecture.md for the planned schema and policies.
import type { QuizData, WheelData } from "./game-logic";

export type SavedGame =
  | { id: string; kind: "wheel"; data: WheelData; updatedAt: number }
  | { id: string; kind: "quiz"; data: QuizData; updatedAt: number };

export interface GameRepository {
  list(): Promise<SavedGame[]>;
  get(id: string): Promise<SavedGame | null>;
  save(game: SavedGame): Promise<SavedGame>;
  remove(id: string): Promise<void>;
}

const KEY = "playberry.games";

function read(): SavedGame[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedGame[]) : [];
  } catch {
    return [];
  }
}

export const localGameRepository: GameRepository = {
  async list() {
    return read().sort((a, b) => b.updatedAt - a.updatedAt);
  },
  async get(id) {
    return read().find((g) => g.id === id) ?? null;
  },
  async save(game) {
    const next = { ...game, updatedAt: Date.now() };
    localStorage.setItem(KEY, JSON.stringify([next, ...read().filter((g) => g.id !== game.id)]));
    return next;
  },
  async remove(id) {
    localStorage.setItem(KEY, JSON.stringify(read().filter((g) => g.id !== id)));
  },
};

export const gameRepository: GameRepository = localGameRepository;

export function newId() {
  return crypto.randomUUID();
}
