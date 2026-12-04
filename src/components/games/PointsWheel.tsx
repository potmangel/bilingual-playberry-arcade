import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, Trophy, MoreHorizontal, Pencil, Users, CircleGauge, Leaf, Sparkles, Pause, Play, ArrowLeft, Palette, Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import farm from "@/assets/strawberry-farm.asset.json";
import wheelFrame from "@/assets/strawberry-wheel-frame.png.asset.json";
import wheelPointer from "@/assets/strawberry-wheel-pointer.png.asset.json";
import { BerryCharacter } from "./BerryCharacter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { applySpin, rankPlayers, berryMood, wheelTargetRotation, type ScorePlayer } from "@/lib/game-logic";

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
type ThemeKey = "classic" | "strawberry";
const THEMES: { id: ThemeKey; icon: string; en: string; zh: string }[] = [
  { id: "classic", icon: "🎨", en: "Playberry Classic", zh: "Playberry 經典" },
  { id: "strawberry", icon: "🍓", en: "Strawberry Farm", zh: "草莓農場" },
];
type Saved = { phase: Phase; players: ScorePlayer[]; turn: number; set: SetKey; theme?: ThemeKey; custom?: number[]; history: { i: number; pts: number }[] };

const fmt = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export function PointsWheel() {
  const { tx } = useI18n();
  const [s, setS] = useState<Saved>({ phase: "setup", players: [], turn: 0, set: "spicy", history: [] });
  const [editor, setEditor] = useState<"players" | "points" | null>(null);
  const [draft, setDraft] = useState<Saved | null>(null);
  const [motion, setMotion] = useState(true);
  const [themeOpen, setThemeOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [last, setLast] = useState<{ name: string; pts: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const defaults = (): ScorePlayer[] =>
    [0, 1, 2, 3].map((i) => ({ name: tx(`Player ${i + 1}`, `玩家 ${i + 1}`), color: COLORS[i] ?? "var(--peach)", icon: ICONS[i] ?? "🐰", score: 0 }));

  useEffect(() => { setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);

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
  const theme = s.theme === "strawberry" ? "strawberry" : "classic";
  const themeInfo = THEMES.find((item) => item.id === theme) ?? THEMES[0];
  const values: readonly number[] = s.set === "custom" ? custom : SETS[s.set];
  const config = draft ?? s;
  const draftCustom = config.custom ?? [1, 2, 3, -1];
  const setCustom = (next: number[]) => setDraft({ ...config, custom: next });
  const openEditor = (kind: "players" | "points") => { setDraft({ ...s, players: s.players.map((p) => ({ ...p })) }); setEditor(kind); };
  const closeEditor = () => { setEditor(null); setDraft(null); };
  const n = values.length;
  const seg = 360 / n;
  const cur = s.players[s.turn];

  const edit = (i: number, patch: Partial<ScorePlayer>) =>
    setDraft({ ...config, players: config.players.map((p, j) => (j === i ? { ...p, ...patch } : p)) });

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

  const mood = berryMood(last?.pts ?? null, spinning);
  const renderGame = () => {
  if (s.phase === "setup") {
    return (
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="farm-setup-mascot"><BerryCharacter mood="waiting" /></div>
        <div className="space-y-5">
        <div className="space-y-3">
          <Button variant="outline" className="h-auto w-full justify-start gap-3 whitespace-normal py-4 text-left" onClick={() => openEditor("players")}>
            <Users className="h-5 w-5 shrink-0" /><span className="min-w-0"><span className="block font-extrabold">{tx("Change players", "更換玩家")}</span><span className="block text-sm text-muted-foreground">{s.players.map((p) => `${p.icon} ${p.name}`).join(" · ")}</span></span><Pencil className="ml-auto h-4 w-4 shrink-0" />
          </Button>
          <Button variant="outline" className="h-auto w-full justify-start gap-3 whitespace-normal py-4 text-left" onClick={() => openEditor("points")}>
            <CircleGauge className="h-5 w-5 shrink-0" /><span className="min-w-0"><span className="block font-extrabold">{tx("Wheel points", "轉盤分數")}</span><span className="block text-sm text-muted-foreground">{values.map(fmt).join(" · ")}</span></span><Pencil className="ml-auto h-4 w-4 shrink-0" />
          </Button>
        </div>
        <Button size="lg" className="btn-pop h-14 w-full whitespace-normal px-4 text-lg font-extrabold" disabled={s.players.some((p) => !p.name.trim()) || (s.set === "custom" && custom.some((v) => Number.isNaN(v)))}
          onClick={() => setS({ ...s, phase: "play", turn: 0, history: [], players: s.players.map((p) => ({ ...p, name: p.name.trim(), score: 0 })) })}>
          {tx("Start game!", "開始遊戲！")}
        </Button>
        </div>
      </div>
    );
  }

  if (s.phase === "end") {
    const ranks = rankPlayers(s.players);
    return (
      <div className="mx-auto max-w-md space-y-4 text-center">
        <div className="farm-end-mascot mx-auto"><BerryCharacter mood="joyful" /></div>
        <Trophy className="mx-auto h-10 w-10 text-berry" />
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
          <Button variant="outline" className="font-bold" onClick={() => openEditor("players")}>{tx("Change players", "更換玩家")}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_17rem] lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="farm-stage">
      <div className={`farm-wheel ${theme === "strawberry" ? "farm-wheel-illustrated" : ""}`}>
        {theme === "strawberry" && <img src={wheelFrame.url} alt="" className="farm-wheel-art" />}
        {theme === "classic" && <div className="farm-pointer" aria-hidden="true">▼</div>}
        <svg viewBox="0 0 300 300" preserveAspectRatio={theme === "strawberry" ? "none" : undefined} className={theme === "strawberry" ? "farm-wheel-spinner" : "w-full drop-shadow-xl"} role="img" aria-label={tx("Points wheel", "分數轉盤")}>
          {theme === "classic" && <>
            <circle cx="150" cy="150" r="157" fill="var(--farm-rim)" stroke="var(--card)" strokeWidth="4" />
            <circle cx="150" cy="150" r="149" fill="var(--card)" />
            {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={150 + 153 * Math.cos(i * Math.PI / 12)} cy={150 + 153 * Math.sin(i * Math.PI / 12)} r="2" fill="var(--butter)" />)}
          </>}
          <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "150px 150px", transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.15,0.85,0.2,1)` : "none" }}>
            {values.map((v, i) => (
              <g key={i}>
                <path d={path(i)} fill={theme === "strawberry" ? `var(--wheel-slice-${i % 2})` : v < 0 ? "var(--muted)" : COLORS[i % 5]} stroke={theme === "strawberry" ? "var(--wheel-divider)" : "var(--card)"} strokeWidth="2" />
                <text x="150" y="150" transform={`rotate(${i * seg + seg / 2 - 90} 150 150) translate(95 0)`} textAnchor="middle" dominantBaseline="middle"
                  className="fill-foreground font-display font-extrabold" fontSize={n > 10 ? 15 : n > 8 ? 18 : 24}>{fmt(v)}</text>
              </g>
            ))}
          </g>
          <circle cx="150" cy="150" r={theme === "strawberry" ? 29 : 26} fill={theme === "strawberry" ? "var(--wheel-hub)" : cur?.color ?? "var(--card)"} stroke={theme === "strawberry" ? "var(--wheel-hub-edge)" : "var(--card)"} strokeWidth="4" />
          {theme === "strawberry" && <path d="M132 139 Q150 125 168 139" fill="none" stroke="var(--card)" strokeWidth="3" strokeLinecap="round" opacity="0.55" />}
          <text x="150" y="152" textAnchor="middle" dominantBaseline="middle" fontSize="24">{cur?.icon}</text>
        </svg>
        {theme === "strawberry" && <img src={wheelPointer.url} alt="" className="farm-wheel-art farm-wheel-pointer-art" />}
      </div>
        <BerryCharacter mood={mood} />
      </div>
      <div className="space-y-3">
        <div className="farm-surface farm-result rounded-3xl p-4 text-center" aria-live="polite">
          <p className="text-sm font-bold text-muted-foreground">{spinning ? tx("Spinning…", "轉呀轉…") : last ? tx(`${last.name} got`, `${last.name} 得到`) : tx("Next up", "輪到")}</p>
          <p className="farm-score font-display font-extrabold" data-negative={last !== null && last.pts < 0}>
            {spinning ? "🎡" : last ? `${fmt(last.pts)} ${last.pts < 0 ? "😵" : "🎉"}` : `${cur?.icon} ${cur?.name}`}
          </p>
          {last && !spinning && <p className="text-sm font-bold">{tx(`Next: ${cur?.name}`, `下一位：${cur?.name}`)}</p>}
        </div>
        <Button size="lg" onClick={spin} disabled={spinning} className="btn-pop h-14 w-full whitespace-normal px-4 text-lg font-extrabold">
          {tx(`Spin, ${cur?.name}!`, `${cur?.name}，轉一下！`)}
        </Button>
        <ul className="space-y-2" aria-label={tx("Scoreboard", "計分板")}>
          {s.players.map((p, i) => (
            <li key={i}>
              <Button variant="ghost" onClick={() => { if (!spinning) { setS({ ...s, turn: i }); setLast(null); } }} disabled={spinning} aria-pressed={i === s.turn}
                className={`farm-surface flex h-auto w-full items-center gap-2 rounded-2xl p-2 pr-3 text-left hover:bg-muted ${i === s.turn ? "ring-3 ring-primary" : ""}`}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg" style={{ background: p.color }}>{p.icon}</span>
              <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
              <span className={`font-display text-xl font-extrabold ${p.score < 0 ? "text-destructive" : ""}`}>{p.score}</span>
              </Button>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="gap-1 font-bold" onClick={undo} disabled={spinning || s.history.length === 0}><RotateCcw className="h-4 w-4" />{tx("Undo", "復原")}</Button>
          <Button variant="secondary" className="font-bold" disabled={spinning} onClick={() => setS({ ...s, phase: "end" })}>{tx("End game", "結束遊戲")}</Button>
        </div>
      </div>
    </div>
  );
  };

  const editMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="shrink-0 gap-2 font-extrabold" disabled={spinning}>
          <Pencil className="h-4 w-4" />{tx("Edit", "編輯")}<MoreHorizontal className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 p-2">
        <DropdownMenuItem className="cursor-pointer gap-3 py-3 font-bold" onSelect={() => openEditor("points")}><CircleGauge />{tx("Edit wheel points", "編輯轉盤分數")}</DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer gap-3 py-3 font-bold" onSelect={() => openEditor("players")}><Users />{tx("Change players", "更換玩家")}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <main className="farm-scene" data-motion={motion} data-theme={theme}>
      {theme === "strawberry" && <img src={farm.url} alt="" className="farm-backdrop" fetchPriority="high" />}
      {theme === "strawberry" && <>
      <Leaf aria-hidden="true" className="farm-decor farm-leaf farm-leaf-one" />
      <Leaf aria-hidden="true" className="farm-decor farm-leaf farm-leaf-two" />
      <Leaf aria-hidden="true" className="farm-decor farm-leaf farm-leaf-three" />
      <Sparkles aria-hidden="true" className="farm-decor farm-shine farm-shine-one" />
      <Sparkles aria-hidden="true" className="farm-decor farm-shine farm-shine-two" />
      <Sparkles aria-hidden="true" className="farm-decor farm-shine farm-shine-three" />
      </>}
      <div className="farm-content">
        <Link to="/play" className="inline-flex items-center gap-2 rounded-full bg-card/90 px-3 py-2 text-sm font-bold"><ArrowLeft className="h-4 w-4" />{tx("All games", "所有遊戲")}</Link>
        <header className="mb-6 mt-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0"><p className="farm-heading mb-1 text-sm font-extrabold text-berry">{themeInfo ? `${themeInfo.icon} ${tx(themeInfo.en, themeInfo.zh)}` : "Playberry"}</p><h1 className="farm-heading text-3xl font-extrabold sm:text-4xl">{tx("Points Wheel", "分數轉盤")}</h1></div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="outline" className="gap-2 font-extrabold" disabled={spinning} onClick={() => setThemeOpen(true)}><Palette className="h-4 w-4" />{tx("Theme", "主題")}</Button>
            <Button variant="outline" size="icon" title={motion ? tx("Pause animations", "暫停動畫") : tx("Play animations", "播放動畫")} aria-label={motion ? tx("Pause animations", "暫停動畫") : tx("Play animations", "播放動畫")} onClick={() => setMotion(!motion)}>{motion ? <Pause /> : <Play />}</Button>
            {editMenu}
          </div>
        </header>
        {renderGame()}
      </div>
      <Dialog open={themeOpen} onOpenChange={setThemeOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-lg">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-xl font-extrabold"><Palette className="h-5 w-5" />{tx("Choose a theme", "選擇主題")}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            {THEMES.map((item) => <Button key={item.id} variant="outline" aria-pressed={theme === item.id} className="theme-option h-auto w-full justify-start gap-4 overflow-hidden whitespace-normal p-3 text-left" onClick={() => { setS((current) => ({ ...current, theme: item.id })); setThemeOpen(false); }}>
              {item.id === "strawberry" ? <img src={farm.url} alt="" className="theme-thumbnail" /> : <span className="theme-thumbnail theme-classic-preview" aria-hidden="true">🎨</span>}
              <span className="flex-1 font-extrabold">{item.icon} {tx(item.en, item.zh)}</span>
              {theme === item.id && <Check className="h-5 w-5 shrink-0 text-primary" />}
            </Button>)}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={editor !== null} onOpenChange={(open) => { if (!open) closeEditor(); }}>
        <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
          <DialogHeader><DialogTitle className="flex items-center gap-2 pr-6 text-xl font-extrabold">{editor === "players" ? <Users className="h-5 w-5" /> : <CircleGauge className="h-5 w-5" />}{editor === "players" ? tx("Change players", "更換玩家") : tx("Edit wheel points", "編輯轉盤分數")}</DialogTitle></DialogHeader>
          {editor === "players" ? <div className="space-y-3"><div className="grid gap-3 ">
          {config.players.map((p, i) => (
            <div key={i} className="rounded-3xl bg-card p-4 shadow-pop">
              <div className="flex items-center gap-2">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-2xl" style={{ background: p.color }}>{p.icon}</span>
                <input value={p.name} maxLength={16} onChange={(e) => edit(i, { name: e.target.value })} aria-label={tx(`Player ${i + 1} name`, `玩家 ${i + 1} 名字`)}
                  className="min-w-0 flex-1 rounded-xl border-2 border-input bg-background px-3 py-2 font-bold outline-hidden focus:border-primary" />
                <Button variant="ghost" type="button" onClick={() => setDraft({ ...config, players: config.players.filter((_, j) => j !== i) })} disabled={config.players.length <= 2}
                  aria-label={tx("Remove player", "移除玩家")} className="shrink-0 rounded-xl p-2 text-muted-foreground hover:bg-muted disabled:opacity-30"><Minus className="h-5 w-5" /></Button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={tx("Character", "角色")}>
                {ICONS.map((ic) => (
                  <Button variant="ghost" type="button" key={ic} onClick={() => edit(i, { icon: ic })} aria-pressed={p.icon === ic}
                    className={`h-8 w-8 p-0 rounded-full text-lg ${p.icon === ic ? "bg-muted ring-3 ring-primary" : "hover:bg-muted"}`}>{ic}</Button>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={tx("Colour", "顏色")}>
                {COLORS.map((c, k) => (
                  <Button variant="ghost" type="button" key={c} onClick={() => edit(i, { color: c })} aria-pressed={p.color === c} aria-label={tx(`Colour ${k + 1}`, `顏色 ${k + 1}`)}
                    className={`h-7 w-7 p-0 rounded-full border-2 border-card ${p.color === c ? "ring-3 ring-foreground" : ""}`} style={{ background: c }} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <Button variant="outline" disabled={config.players.length >= 8} className="w-full gap-2 rounded-xl font-bold"
          onClick={() => { const i = config.players.length; setDraft({ ...config, players: [...config.players, { name: tx(`Player ${i + 1}`, `玩家 ${i + 1}`), color: COLORS[i % COLORS.length] ?? "var(--peach)", icon: ICONS[i % ICONS.length] ?? "🐰", score: 0 }] }); }}>
          <Plus className="h-4 w-4" />{tx("Add player", "新增玩家")}
        </Button></div> : <div className="space-y-3">
          <p className="text-sm font-bold">{tx("Wheel points", "轉盤分數")}</p>
          <div className="mt-2 grid gap-2 ">
            {(Object.keys(SETS) as (keyof typeof SETS)[]).map((k) => (
              <Button variant="outline" type="button" key={k} onClick={() => setDraft({ ...config, set: k })} aria-pressed={config.set === k}
                className={`h-auto w-full flex-col items-start whitespace-normal rounded-xl border-2 p-3 text-left ${config.set === k ? "border-primary bg-muted" : "border-input"}`}>
                <span className="font-extrabold">{k === "happy" ? tx("😊 Happy (all plus)", "😊 開心版（全部加分）") : tx("🌶️ Spicy (with minus)", "🌶️ 刺激版（有扣分）")}</span>
                <span className="block text-sm text-muted-foreground">{SETS[k].map(fmt).join("  ")}</span>
              </Button>
            ))}
            <Button variant="outline" type="button" onClick={() => setDraft({ ...config, set: "custom", custom: draftCustom })} aria-pressed={config.set === "custom"}
              className={`h-auto w-full flex-col items-start whitespace-normal rounded-xl border-2 p-3 text-left  ${config.set === "custom" ? "border-primary bg-muted" : "border-input"}`}>
              <span className="font-extrabold">{tx("✏️ Custom (your own points)", "✏️ 自訂（自己設定分數）")}</span>
              <span className="block text-sm text-muted-foreground">{draftCustom.map(fmt).join("  ")}</span>
            </Button>
          </div>
          {config.set === "custom" && (
            <div className="mt-3">

              <div className="mt-2 grid gap-2">
                {draftCustom.map((v, i) => (
                  <div key={i} className="flex items-center gap-3 border-b border-border py-2">
                    <label className="flex-1 text-sm font-bold" htmlFor={`points-space-${i}`}>{tx(`Space ${i + 1}`, `第 ${i + 1} 格`)}</label>
                    <input id={`points-space-${i}`} type="number" inputMode="numeric" value={Number.isNaN(v) ? "" : v} min={-999} max={999}
                      aria-label={tx(`Space ${i + 1} points`, `第 ${i + 1} 格分數`)}
                      onChange={(e) => setCustom(draftCustom.map((x, j) => (j === i ? Math.max(-999, Math.min(999, Math.trunc(e.target.valueAsNumber))) : x)))}
                      className="w-16 rounded-lg border-2 border-input bg-background px-2 py-1 text-center font-bold outline-hidden focus:border-primary" />
                    <Button variant="outline" type="button" onClick={() => setCustom(draftCustom.filter((_, j) => j !== i))} disabled={draftCustom.length <= 2}
                      aria-label={tx("Remove space", "刪除這格")} className="rounded-lg p-1 text-muted-foreground hover:bg-muted disabled:opacity-30"><Minus className="h-4 w-4" /></Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" className="gap-1 rounded-xl font-bold" disabled={draftCustom.length >= 12}
                  onClick={() => setCustom([...draftCustom, 1])}><Plus className="h-4 w-4" />{tx("Add space", "新增一格")}</Button>
              </div>
            </div>
          )}
        </div>}
          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <Button className="font-extrabold" disabled={editor === "players" ? config.players.some((p) => !p.name.trim()) : config.set === "custom" && draftCustom.some((v) => !Number.isFinite(v))}
              onClick={() => {
                if (editor === "points") {
                  setS({ ...s, set: config.set, custom: draftCustom });
                  setRotation(0); setLast(null);
                } else {
                  setS({ ...s, players: config.players.map((p) => ({ ...p, name: p.name.trim(), score: 0 })), turn: 0, history: [], phase: s.phase === "setup" ? "setup" : "play" });
                  setRotation(0); setLast(null);
                }
                closeEditor();
              }}>{editor === "players" && s.phase !== "setup" ? tx("Save players & start new game", "儲存玩家並開始新遊戲") : tx("Save changes", "儲存變更")}</Button>
            <Button variant="outline" onClick={closeEditor}>{tx("Cancel", "取消")}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}