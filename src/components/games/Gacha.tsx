import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

type Prize = { id: string; emoji: string; en: string; zh: string; rare?: boolean };
const PRIZES: Prize[] = [
  { id: "bunny", emoji: "🐰", en: "Bunny", zh: "小兔子" },
  { id: "bear", emoji: "🐻", en: "Bear", zh: "小熊" },
  { id: "cat", emoji: "🐱", en: "Kitty", zh: "小貓咪" },
  { id: "chick", emoji: "🐥", en: "Chick", zh: "小雞" },
  { id: "panda", emoji: "🐼", en: "Panda", zh: "熊貓" },
  { id: "frog", emoji: "🐸", en: "Frog", zh: "青蛙" },
  { id: "whale", emoji: "🐳", en: "Whale", zh: "鯨魚" },
  { id: "rainbow", emoji: "🌈", en: "Rainbow", zh: "彩虹", rare: true },
  { id: "unicorn", emoji: "🦄", en: "Unicorn", zh: "獨角獸", rare: true },
];
const CAPSULES = ["bg-peach", "bg-sky", "bg-lavender", "bg-butter", "bg-mint"];
const KEY = "playberry.stickers";
const DAILY_TOKENS = 5;

function pick(): Prize {
  const pool = PRIZES.flatMap((p) => (p.rare ? [p] : [p, p, p]));
  return pool[Math.floor(Math.random() * pool.length)]!;
}

export function Gacha() {
  const { tx, lang } = useI18n();
  const [album, setAlbum] = useState<Record<string, number>>({});
  const [tokens, setTokens] = useState(DAILY_TOKENS);
  const [phase, setPhase] = useState<"idle" | "shake" | "reveal">("idle");
  const [prize, setPrize] = useState<Prize | null>(null);
  const [color, setColor] = useState(0);

  useEffect(() => {
    try { setAlbum(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, number>); } catch { /* ignore */ }
  }, []);

  const turn = () => {
    if (phase === "shake" || tokens <= 0) return;
    setPhase("shake");
    setTokens((t) => t - 1);
    setTimeout(() => {
      const p = pick();
      setPrize(p);
      setColor(Math.floor(Math.random() * CAPSULES.length));
      setAlbum((a) => {
        const next = { ...a, [p.id]: (a[p.id] ?? 0) + 1 };
        localStorage.setItem(KEY, JSON.stringify(next));
        return next;
      });
      setPhase("reveal");
    }, 1100);
  };

  const owned = PRIZES.filter((p) => (album[p.id] ?? 0) > 0).length;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col items-center">
        <div className={`relative w-64 ${phase === "shake" ? "animate-wobble" : ""}`}>
          <div className="relative h-56 overflow-hidden rounded-t-[7rem] border-8 border-card bg-sky/50">
            {Array.from({ length: 11 }, (_, i) => (
              <span key={i} className={`absolute h-12 w-12 rounded-full border-4 border-card ${CAPSULES[i % 5]}`}
                style={{ left: `${(i * 37) % 80 + 4}%`, bottom: `${Math.floor(i / 4) * 26 + 2}%`, transform: "translateX(-20%)" }} />
            ))}
          </div>
          <div className="flex h-28 items-center justify-between rounded-b-3xl bg-peach-deep px-6">
            <button onClick={turn} disabled={tokens <= 0 || phase === "shake"} aria-label={tx("Turn the handle", "轉動把手")}
              className={`grid h-16 w-16 place-items-center rounded-full bg-butter text-2xl font-black shadow-pop transition-transform disabled:opacity-60 ${phase === "shake" ? "rotate-180 duration-1000" : ""}`}>
              ✦
            </button>
            <div className="h-14 w-16 rounded-2xl bg-foreground/25" />
          </div>
        </div>
        <Button size="lg" onClick={turn} disabled={tokens <= 0 || phase === "shake"} className="btn-pop mt-6 h-14 px-10 text-lg font-extrabold">
          {tx("Turn it!", "扭一下！")} · 🪙 {tokens}
        </Button>
        {tokens <= 0 && (
          <button className="mt-3 text-sm font-bold text-primary underline" onClick={() => setTokens(DAILY_TOKENS)}>
            {tx("Out of play tokens — refill (free)", "遊戲幣用完了 — 免費補充")}
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div className="grid min-h-40 place-items-center rounded-3xl bg-card p-5 text-center shadow-pop" aria-live="polite">
          {phase === "reveal" && prize ? (
            <div key={`${prize.id}-${tokens}`} className="animate-drop">
              <div className={`mx-auto grid h-24 w-24 place-items-center rounded-full ${CAPSULES[color]} text-5xl`}>{prize.emoji}</div>
              <p className="mt-2 font-display text-2xl font-extrabold">
                {prize.rare && "✨ "}{lang === "zh" ? prize.zh : prize.en}
              </p>
              <p className="text-sm text-muted-foreground">{tx("Added to your sticker album!", "已加入你的貼紙冊！")}</p>
            </div>
          ) : (
            <p className="font-bold text-muted-foreground">{phase === "shake" ? tx("Rolling…", "咕嚕咕嚕…") : tx("Turn the machine to get a sticker!", "扭一扭，收集可愛貼紙！")}</p>
          )}
        </div>
        <div className="rounded-3xl bg-card p-5 shadow-pop">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold">{tx("Sticker album", "貼紙冊")}</h2>
            <span className="text-sm font-bold text-muted-foreground">{owned} / {PRIZES.length}</span>
          </div>
          <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-5">
            {PRIZES.map((p) => {
              const c = album[p.id] ?? 0;
              return (
                <div key={p.id} title={lang === "zh" ? p.zh : p.en}
                  className={`relative grid aspect-square place-items-center rounded-2xl text-2xl ${c ? "bg-muted" : "bg-muted/50 grayscale opacity-40"}`}>
                  {c ? p.emoji : "?"}
                  {c > 1 && <span className="absolute -right-1 -top-1 rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">{c}</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
