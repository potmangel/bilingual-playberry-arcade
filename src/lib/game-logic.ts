// Pure game rules, shared by the games and covered by tests.

export type QuizQuestion = { question: string; options: string[]; answer: number };
export type WheelData = { title: string; entries: string[] };
export type QuizData = { title: string; questions: QuizQuestion[] };

/** Rotation (deg) that lands the top pointer on the centre of segment `index`, at least `turns` full spins past `current`. */
export function wheelTargetRotation(current: number, index: number, count: number, turns = 5, jitter = 0): number {
  const seg = 360 / count;
  const landing = (360 - (index * seg + seg / 2 + jitter * seg * 0.35)) % 360;
  const base = current - (((current % 360) + 360) % 360);
  return base + turns * 360 + ((landing + 360) % 360);
}

/** Which segment sits under the top pointer for a given rotation. */
export function segmentAtPointer(rotation: number, count: number): number {
  const seg = 360 / count;
  const angle = (360 - (((rotation % 360) + 360) % 360)) % 360;
  return Math.floor(angle / seg) % count;
}

export function quizScore(questions: QuizQuestion[], picks: number[]): number {
  return questions.reduce((sum, q, i) => sum + (picks[i] === q.answer ? 1 : 0), 0);
}

export function starsFor(score: number, total: number): number {
  if (total === 0) return 0;
  const r = score / total;
  return r >= 0.9 ? 3 : r >= 0.6 ? 2 : r > 0 ? 1 : 0;
}

export function shuffle<T>(list: T[], rand: () => number = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return a;
}

// Share links carry the whole game in the URL, so no account or server is needed to share.
export function encodeGame(data: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeGame<T>(code: string): T | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

export function isWheelData(v: unknown): v is WheelData {
  const d = v as WheelData;
  return !!d && typeof d.title === "string" && Array.isArray(d.entries) && d.entries.length >= 2 && d.entries.every((e) => typeof e === "string");
}

export function isQuizData(v: unknown): v is QuizData {
  const d = v as QuizData;
  return (
    !!d && typeof d.title === "string" && Array.isArray(d.questions) && d.questions.length > 0 &&
    d.questions.every((q) => typeof q.question === "string" && Array.isArray(q.options) && q.options.length >= 2 && typeof q.answer === "number" && q.answer >= 0 && q.answer < q.options.length)
  );
}

// ---- Points wheel: players take turns spinning for points (negative points count too).
export type ScorePlayer = { name: string; color: string; icon: string; score: number };

/** Adds the spun points to the current player and passes the turn to the next player. */
export function applySpin(players: ScorePlayer[], turn: number, points: number): { players: ScorePlayer[]; turn: number } {
  if (players.length === 0) return { players, turn: 0 };
  const t = ((turn % players.length) + players.length) % players.length;
  return { players: players.map((p, i) => (i === t ? { ...p, score: p.score + points } : p)), turn: (t + 1) % players.length };
}

/** Final standings: highest score first; tied players share a place. */
export function rankPlayers(players: ScorePlayer[]): { player: ScorePlayer; place: number }[] {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  return sorted.map((player) => ({ player, place: sorted.findIndex((p) => p.score === player.score) + 1 }));
}

export type BerryMood = "waiting" | "happy" | "joyful" | "sad" | "crying" | "spinning";

/** Visual reaction only: scoring remains unchanged. Five points marks a big result. */
export function berryMood(points: number | null, spinning = false): BerryMood {
  if (spinning) return "spinning";
  if (points === null || points === 0) return "waiting";
  if (points >= 5) return "joyful";
  if (points > 0) return "happy";
  return points <= -5 ? "crying" : "sad";
}
