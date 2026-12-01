import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { applySpin, rankPlayers, wheelTargetRotation, type ScorePlayer } from "@/lib/game-logic";

const COLORS = ["var(--peach)", "var(--sky)", "var(--lavender)", "var(--butter)", "var(--mint)", "var(--peach-deep)", "var(--sky-deep)", "var(--lavender-deep)"];
const ICONS = ["🐰", "🐻", "🐱", "🐶", "🦊", "🐼", "🐸", "🐧", "🦄", "🐥"];
const SETS = {
  happy: [1, 2, 3, 5, 1, 2, 4, 10],
  spicy: [5, -2, 3, -1, 10, 0, 2, -5],
} as const;
const SPIN_MS = 3800;
const KEY = "playberry.pointswheel";

type Phase = "setup" | "play" | "end";
type SetKey = keyof typeof SETS | "custom";
type Saved = { phase: Phase; players: ScorePlayer[]; turn: number; set: SetKey; custom?: number[]; history: { i: number; pts: number }[] };

const fmt = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export function PointsWheel() {
  const { tx } = useI18n();
  const [s, setS] = useState<Saved>({ phase: "setup", players: [], turn: 0, set: "spicy", history: [] });
  const [loaded, setLoaded] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [last, setLast] = useState<{ name: string; pts: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const defaults = (): ScorePlayer[] =>
    [0, 1, 2, 3].map((i) => ({ name: tx(`Player ${i + 1}`, `玩家 ${i + 1}`), color: COLORS[i]!, icon: ICONS[i]!, score: 0 }));

  // Restore an unfinished game on this device after hydration.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const v = raw ? (JSON.parse(raw) as Saved) : null;
      if (v && Array.isArray(v.players) && v.players.length >= 2) setS({ ...v, custom: Array.isArray(v.custom) && v.custom.length >= 2 ? v.custom : [1, 2, 3, -1] });
      else setS((x) => ({ ...x, players: defaults() }));
    } catch {
      setS((x) => ({ ...x, players: defaults() }));
    }
    setLoaded(true);
    return () => clearTimeout(timer.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(s));
  }, [s, loaded]);

  const custom = s.custom ?? [1, 2, 3, -1];
  const values: readonly number[] = s.set === "custom" ? custom : SETS[s.set];
  const setCustom = (next: number[]) => setS({ ...s, custom: next });
  const n = values.length;
  const seg = 360 / n;
  const cur = s.players[s.turn];

  const edit = (i: number, patch: Partial<ScorePlayer>) =>
    setS({ ...s, players: s.players.map((p, j) => (j === i ? { ...p, ...patch } : p)) });

  const spin = () => {
    if (spinning || !cur) return;
    const idx = Math.floor(Math.random() * n);
    const pts = values[idx] ?? 0;
    setLast(null);
    setSpinning(true);
    setRotation((r) => wheelTargetRotation(r, idx, n, 5, Math.random() - 0.5));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSpinning(false);
      setLast({ name: cur.name, pts });
      setS((x) => ({ ...x, ...applySpin(x.players, x.turn, pts), history: [...x.history, { i: x.turn, pts }] }));
    }, SPIN_MS);
  };

  const undo = () => {
    const h = s.history[s.history.length - 1];
    if (!h || spinning) return;
    setS({ ...s, turn: h.i, history: s.history.slice(0, -1), players: s.players.map((p, j) => (j === h.i ? { ...p, score: p.score - h.pts } : p)) });
    setLast(null);
  };

  const path = (i: number) => {
    const a0 = ((i * seg - 90) * Math.PI) / 180;
    const a1 = (((i + 1) * seg - 90) * Math.PI) / 180;
    const r = 145;
    return `M150 150 L${150 + r * Math.cos(a0)} ${150 + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${150 + r * Math.cos(a1)} ${150 + r * Math.sin(a1)} Z`;
  };

  if (!loaded) return <div className="min-h-64" />;

  if (s.phase === "setup") {
    return (
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          {s.players.map((p, i) => (
            <div key={i} className="rounded-3xl bg-card p-4 shadow-pop">
              <div className="flex items-center gap-2">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-2xl" style={{ background: p.color }}>{p.icon}</span>
                <input value={p.name} maxLength={16} onChange={(e) => edit(i, { name: e.target.value })} aria-label={tx(`Player ${i + 1} name`, `玩家 ${i + 1} 名字`)}
                  className="min-w-0 flex-1 rounded-xl border-2 border-input bg-background px-3 py-2 font-bold outline-hidden focus:border-primary" />
                <button onClick={() => setS({ ...s, players: s.players.filter((_, j) => j !== i) })} disabled={s.players.length <= 2}
                  aria-label={tx("Remove player", "移除玩家")} className="shrink-0 rounded-xl p-2 text-muted-foreground hover:bg-muted disabled:opacity-30"><Minus className="h-5 w-5" /></button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={tx("Character", "角色")}>
                {ICONS.map((ic) => (
                  <button key={ic} onClick={() => edit(i, { icon: ic })} aria-pressed={p.icon === ic}
                    className={`h-8 w-8 rounded-full text-lg ${p.icon === ic ? "bg-muted ring-3 ring-primary" : "hover:bg-muted"}`}>{ic}</button>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={tx("Colour", "顏色")}>
                {COLORS.map((c, k) => (
                  <button key={c} onClick={() => edit(i, { color: c })} aria-pressed={p.color === c} aria-label={tx(`Colour ${k + 1}`, `顏色 ${k + 1}`)}
                    className={`h-7 w-7 rounded-full border-2 border-card ${p.color === c ? "ring-3 ring-foreground" : ""}`} style={{ background: c }} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <Button variant="outline" disabled={s.players.length >= 8} className="w-full gap-2 rounded-xl font-bold"
          onClick={() => { const i = s.players.length; setS({ ...s, players: [...s.players, { name: tx(`Player ${i + 1}`, `玩家 ${i + 1}`), color: COLORS[i % COLORS.length]!, icon: ICONS[i % ICONS.length]!, score: 0 }] }); }}>
          <Plus className="h-4 w-4" />{tx("Add player", "新增玩家")}
        </Button>
        <div className="rounded-3xl bg-card p-4 shadow-pop">
          <p className="text-sm font-bold">{tx("Wheel points", "轉盤分數")}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(Object.keys(SETS) as (keyof typeof SETS)[]).map((k) => (
              <button key={k} onClick={() => setS({ ...s, set: k })} aria-pressed={s.set === k}
                className={`rounded-2xl border-2 p-3 text-left ${s.set === k ? "border-primary bg-muted" : "border-input"}`}>
                <span className="font-extrabold">{k === "happy" ? tx("😊 Happy (all plus)", "😊 開心版（全部加分）") : tx("🌶️ Spicy (with minus)", "🌶️ 刺激版（有扣分）")}</span>
                <span className="block text-sm text-muted-foreground">{SETS[k].map(fmt).join("  ")}</span>
              </button>
            ))}
            <button onClick={() => setS({ ...s, set: "custom", custom })} aria-pressed={s.set === "custom"}
              className={`rounded-2xl border-2 p-3 text-left sm:col-span-2 ${s.set === "custom" ? "border-primary bg-muted" : "border-input"}`}>
              <span className="font-extrabold">{tx("✏️ Custom (your own points)", "✏️ 自訂（自己設定分數）")}</span>
              <span className="block text-sm text-muted-foreground">{custom.map(fmt).join("  ")}</span>
            </button>
          </div>
          {s.set === "custom" && (
            <div className="mt-3">
              <p className="text-sm text-muted-foreground">{tx("Each box is one space on the wheel. Use minus numbers to take points away.", "每一格就是轉盤上的一格，輸入負數就是扣分。")}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {custom.map((v, i) => (
                  <div key={i} className="flex items-center gap-1 rounded-xl bg-background p-1">
                    <input type="number" inputMode="numeric" value={Number.isNaN(v) ? "" : v} min={-999} max={999}
                      aria-label={tx(`Space ${i + 1} points`, `第 ${i + 1} 格分數`)}
                      onChange={(e) => setCustom(custom.map((x, j) => (j === i ? Math.max(-999, Math.min(999, Math.trunc(e.target.valueAsNumber))) : x)))}
                      className="w-16 rounded-lg border-2 border-input bg-background px-2 py-1 text-center font-bold outline-hidden focus:border-primary" />
                    <button onClick={() => setCustom(custom.filter((_, j) => j !== i))} disabled={custom.length <= 2}
                      aria-label={tx("Remove space", "刪除這格")} className="rounded-lg p-1 text-muted-foreground hover:bg-muted disabled:opacity-30"><Minus className="h-4 w-4" /></button>
                  </div>
                ))}
                <Button variant="outline" size="sm" className="gap-1 rounded-xl font-bold" disabled={custom.length >= 12}
                  onClick={() => setCustom([...custom, 1])}><Plus className="h-4 w-4" />{tx("Add space", "新增一格")}</Button>
              </div>
            </div>
          )}
        </div>
        <Button size="lg" className="btn-pop h-14 w-full text-lg font-extrabold" disabled={s.players.some((p) => !p.name.trim()) || (s.set === "custom" && custom.some((v) => Number.isNaN(v)))}
          onClick={() => setS({ ...s, phase: "play", turn: 0, history: [], players: s.players.map((p) => ({ ...p, name: p.name.trim(), score: 0 })) })}>
          {tx("Start game!", "開始遊戲！")}
        </Button>
      </div>
    );
  }

  if (s.phase === "end") {
    const ranks = rankPlayers(s.players);
    return (
      <div className="mx-auto max-w-md space-y-4 text-center">
        <Trophy className="mx-auto h-14 w-14 text-primary" />
        <h2 className="text-2xl font-extrabold">{tx("Final scores", "最終分數")}</h2>
        <ol className="space-y-2">
          {ranks.map(({ player, place }, i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-pop">
              <span className="w-8 shrink-0 font-display text-xl font-extrabold">{place === 1 ? "🥇" : place === 2 ? "🥈" : place === 3 ? "🥉" : place}</span>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-xl" style={{ background: player.color }}>{player.icon}</span>
              <span className="min-w-0 flex-1 truncate text-left font-bold">{player.name}</span>
              <span className="font-display text-xl font-extrabold">{player.score}</span>
            </li>
          ))}
        </ol>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button className="btn-pop font-extrabold" onClick={() => setS({ ...s, phase: "play", turn: 0, history: [], players: s.players.map((p) => ({ ...p, score: 0 })) })}>{tx("Play again", "再玩一次")}</Button>
          <Button variant="outline" className="font-bold" onClick={() => setS({ ...s, phase: "setup" })}>{tx("Change players", "更換玩家")}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="relative mx-auto w-full max-w-[24rem]">
        <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2 border-x-[16px] border-t-[28px] border-x-transparent border-t-foreground" aria-hidden="true" />
        <svg viewBox="0 0 300 300" className="w-full drop-shadow-xl" role="img" aria-label={tx("Points wheel", "分數轉盤")}>
          <circle cx="150" cy="150" r="149" fill="var(--card)" />
          <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "150px 150px", transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.15,0.85,0.2,1)` : "none" }}>
            {values.map((v, i) => (
              <g key={i}>
                <path d={path(i)} fill={v < 0 ? "var(--muted)" : COLORS[i % 5]} stroke="var(--card)" strokeWidth="2" />
                <text x="150" y="150" transform={`rotate(${i * seg + seg / 2 - 90} 150 150) translate(95 0)`} textAnchor="middle" dominantBaseline="middle"
                  className="fill-foreground font-display font-extrabold" fontSize={n > 10 ? 15 : n > 8 ? 18 : 22}>{fmt(v)}</text>
              </g>
            ))}
          </g>
          <circle cx="150" cy="150" r="26" fill={cur?.color ?? "var(--card)"} stroke="var(--card)" strokeWidth="4" />
          <text x="150" y="152" textAnchor="middle" dominantBaseline="middle" fontSize="24">{cur?.icon}</text>
        </svg>
      </div>
      <div className="space-y-3">
        <div className="rounded-3xl bg-card p-4 text-center shadow-pop" aria-live="polite">
          <p className="text-sm font-bold text-muted-foreground">{spinning ? tx("Spinning…", "轉呀轉…") : last ? tx(`${last.name} got`, `${last.name} 得到`) : tx("Next up", "輪到")}</p>
          <p className="font-display text-2xl font-extrabold">
            {spinning ? "🎡" : last ? `${fmt(last.pts)} ${last.pts < 0 ? "😵" : "🎉"}` : `${cur?.icon} ${cur?.name}`}
          </p>
          {last && !spinning && <p className="text-sm font-bold">{tx(`Next: ${cur?.name}`, `下一位：${cur?.name}`)}</p>}
        </div>
        <Button size="lg" onClick={spin} disabled={spinning} className="btn-pop h-14 w-full text-lg font-extrabold">
          {tx(`Spin, ${cur?.name}!`, `${cur?.name}，轉一下！`)}
        </Button>
        <ul className="space-y-2" aria-label={tx("Scoreboard", "計分板")}>
          {s.players.map((p, i) => (
            <li key={i}>
              <button onClick={() => { if (!spinning) { setS({ ...s, turn: i }); setLast(null); } }} disabled={spinning} aria-pressed={i === s.turn}
                className={`flex w-full items-center gap-2 rounded-2xl bg-card p-2 pr-3 text-left hover:bg-muted ${i === s.turn ? "ring-3 ring-primary" : ""}`}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg" style={{ background: p.color }}>{p.icon}</span>
              <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
              <span className={`font-display text-xl font-extrabold ${p.score < 0 ? "text-destructive" : ""}`}>{p.score}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="text-center text-xs text-muted-foreground">{tx("Tap a player to choose who spins next.", "點選玩家，就能換他轉下一次。")}</p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="gap-1 font-bold" onClick={undo} disabled={spinning || s.history.length === 0}><RotateCcw className="h-4 w-4" />{tx("Undo", "復原")}</Button>
          <Button variant="secondary" className="font-bold" disabled={spinning} onClick={() => setS({ ...s, phase: "end" })}>{tx("End game", "結束遊戲")}</Button>
        </div>
      </div>
    </div>
  );
}
