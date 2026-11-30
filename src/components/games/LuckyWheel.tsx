import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { wheelTargetRotation } from "@/lib/game-logic";

const FILLS = ["var(--peach)", "var(--sky)", "var(--lavender)", "var(--butter)", "var(--mint)"];
const SPIN_MS = 4200;

export function LuckyWheel({ entries }: { entries: string[] }) {
  const { tx } = useI18n();
  const [items, setItems] = useState(entries);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [removeWinner, setRemoveWinner] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const list = items.length >= 2 ? items : entries;
  const n = list.length;
  const seg = 360 / n;

  const spin = () => {
    if (spinning || n < 2) return;
    if (winner && removeWinner && items.length > 2) setItems(items.filter((e) => e !== winner));
    const current = winner && removeWinner && items.length > 2 ? items.filter((e) => e !== winner) : list;
    const idx = Math.floor(Math.random() * current.length);
    setWinner(null);
    setSpinning(true);
    setRotation((r) => wheelTargetRotation(r, idx, current.length, 5, Math.random() - 0.5));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSpinning(false);
      setWinner(current[idx] ?? null);
    }, SPIN_MS);
  };

  const path = (i: number) => {
    const a0 = ((i * seg - 90) * Math.PI) / 180;
    const a1 = (((i + 1) * seg - 90) * Math.PI) / 180;
    const r = 145;
    return `M150 150 L${150 + r * Math.cos(a0)} ${150 + r * Math.sin(a0)} A${r} ${r} 0 ${seg > 180 ? 1 : 0} 1 ${150 + r * Math.cos(a1)} ${150 + r * Math.sin(a1)} Z`;
  };

  return (
    <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="relative mx-auto w-full max-w-[24rem]">
        <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2 border-x-[16px] border-t-[28px] border-x-transparent border-t-foreground" aria-hidden="true" />
        <svg viewBox="0 0 300 300" className="w-full drop-shadow-xl" role="img" aria-label={tx("Lucky wheel", "幸運轉盤")}>
          <circle cx="150" cy="150" r="149" fill="var(--card)" />
          <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "150px 150px", transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.15,0.85,0.2,1)` : "none" }}>
            {list.map((e, i) => {
              const mid = i * seg + seg / 2;
              return (
                <g key={`${e}-${i}`}>
                  <path d={path(i)} fill={n % FILLS.length === 1 && i === n - 1 ? FILLS[1] : FILLS[i % FILLS.length]} stroke="var(--card)" strokeWidth="2" />
                  <text x="150" y="150" transform={`rotate(${mid - 90} 150 150) translate(${n > 10 ? 70 : 60} 0)`} dominantBaseline="middle"
                    className="fill-foreground font-display font-bold" fontSize={n > 12 ? 10 : n > 8 ? 12 : 15}>
                    {e.length > 12 ? `${e.slice(0, 11)}…` : e}
                  </text>
                </g>
              );
            })}
          </g>
          <circle cx="150" cy="150" r="22" fill="var(--card)" stroke="var(--border)" strokeWidth="3" />
          <text x="150" y="152" textAnchor="middle" dominantBaseline="middle" fontSize="18">🍓</text>
        </svg>
      </div>
      <div className="space-y-4 text-center md:text-left">
        <div className="min-h-24 rounded-3xl bg-card p-4 shadow-pop" aria-live="polite">
          <p className="text-sm font-bold text-muted-foreground">{tx("Result", "結果")}</p>
          <p className="font-display text-2xl font-extrabold">{spinning ? tx("Spinning…", "轉呀轉…") : winner ? `🎉 ${winner}` : "—"}</p>
        </div>
        <Button size="lg" onClick={spin} disabled={spinning} className="btn-pop h-14 w-full text-lg font-extrabold">
          {tx("Spin!", "轉一下！")}
        </Button>
        <label className="flex items-center justify-center gap-2 text-sm font-semibold md:justify-start">
          <input type="checkbox" checked={removeWinner} onChange={(e) => setRemoveWinner(e.target.checked)} className="h-4 w-4 accent-primary" />
          {tx("Remove the winner next spin", "下一輪移除抽中的項目")}
        </label>
        {items.length !== entries.length && (
          <button className="text-sm font-bold text-primary underline" onClick={() => { setItems(entries); setWinner(null); }}>
            {tx("Reset entries", "重設項目")}
          </button>
        )}
      </div>
    </div>
  );
}
