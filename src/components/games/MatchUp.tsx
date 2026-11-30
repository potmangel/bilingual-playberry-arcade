import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { shuffle } from "@/lib/game-logic";

type Pair = { emoji: string; en: string; zh: string };
const PAIRS: Pair[] = [
  { emoji: "🍎", en: "Apple", zh: "蘋果" },
  { emoji: "🐶", en: "Dog", zh: "小狗" },
  { emoji: "☀️", en: "Sun", zh: "太陽" },
  { emoji: "🚲", en: "Bike", zh: "腳踏車" },
  { emoji: "🌧️", en: "Rain", zh: "下雨" },
  { emoji: "📚", en: "Book", zh: "書本" },
  { emoji: "🐟", en: "Fish", zh: "魚" },
  { emoji: "🌙", en: "Moon", zh: "月亮" },
];
type Card = { key: string; pair: number; face: "pic" | "word" };

function deal(count: number): Card[] {
  const chosen = shuffle(PAIRS.map((_, i) => i)).slice(0, count);
  return shuffle(chosen.flatMap((p) => [{ key: `${p}-pic`, pair: p, face: "pic" as const }, { key: `${p}-word`, pair: p, face: "word" as const }]));
}

export function MatchUp() {
  const { tx, lang } = useI18n();
  const [size, setSize] = useState(6);
  const [cards, setCards] = useState<Card[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);

  const restart = (n = size) => { setCards(deal(n)); setOpen([]); setMatched(new Set()); setMoves(0); };
  useEffect(() => { restart(size); }, [size]); // eslint-disable-line react-hooks/exhaustive-deps

  const flip = (i: number) => {
    const c = cards[i];
    if (!c || open.length === 2 || open.includes(i) || matched.has(c.pair)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((x) => cards[x]!);
      if (a && b && a.pair === b.pair) {
        setTimeout(() => { setMatched((s) => new Set(s).add(a.pair)); setOpen([]); }, 400);
      } else {
        setTimeout(() => setOpen([]), 900);
      }
    }
  };

  const won = cards.length > 0 && matched.size === cards.length / 2;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[4, 6, 8].map((n) => (
            <button key={n} onClick={() => setSize(n)} aria-pressed={size === n}
              className={`rounded-full px-4 py-2 text-sm font-bold ${size === n ? "bg-card shadow-pop" : "bg-card/50"}`}>
              {n === 4 ? tx("Easy", "簡單") : n === 6 ? tx("Medium", "中等") : tx("Hard", "困難")}
            </button>
          ))}
        </div>
        <p className="font-bold">{tx("Moves", "步數")}: {moves} · {tx("Pairs", "配對")}: {matched.size}/{cards.length / 2}</p>
      </div>
      <p className="mt-2 text-sm text-foreground/70">{tx("Match each picture with its word.", "把圖片和對應的字配成一對。")}</p>
      {won ? (
        <div className="mt-6 rounded-3xl bg-card p-8 text-center shadow-pop" aria-live="polite">
          <p className="text-5xl">🏆</p>
          <h2 className="mt-2 text-3xl font-extrabold">{tx(`All matched in ${moves} moves!`, `${moves} 步完成全部配對！`)}</h2>
          <Button className="btn-pop mt-5 h-12 px-8 text-lg font-bold" onClick={() => restart()}>{tx("Play again", "再玩一次")}</Button>
        </div>
      ) : (
        <div className={`mt-5 grid gap-3 ${size === 8 ? "grid-cols-4" : size === 6 ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-4"}`}>
          {cards.map((c, i) => {
            const shown = open.includes(i) || matched.has(c.pair);
            const p = PAIRS[c.pair]!;
            return (
              <button key={c.key} onClick={() => flip(i)} aria-label={shown ? (c.face === "pic" ? p.emoji : lang === "zh" ? p.zh : p.en) : tx("Hidden card", "蓋著的卡片")}
                className={`btn-pop grid aspect-square place-items-center rounded-2xl! p-1 font-display font-extrabold transition-colors ${matched.has(c.pair) ? "bg-mint" : shown ? "bg-card" : "bg-lavender-deep text-primary-foreground"}`}>
                {shown ? (c.face === "pic" ? <span className="text-4xl sm:text-5xl">{p.emoji}</span> : <span className="text-lg sm:text-2xl">{lang === "zh" ? p.zh : p.en}</span>) : <span className="text-2xl">?</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
