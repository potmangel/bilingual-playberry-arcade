import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LuckyWheel } from "@/components/games/LuckyWheel";
import { SaveShareBar } from "@/components/SaveShareBar";
import { Button } from "@/components/ui/button";
import { encodeGame, isWheelData, type WheelData } from "@/lib/game-logic";
import { gameRepository, newId } from "@/lib/game-repository";
import { useI18n } from "@/lib/i18n";
import { defaultWheel } from "@/lib/presets";

export const Route = createFileRoute("/create/wheel")({
  validateSearch: (s: Record<string, unknown>): { id?: string } => (typeof s["id"] === "string" ? { id: s["id"] } : {}),
  head: () => ({
    meta: [
      { title: "Custom wheel 自訂轉盤 — Playberry" },
      { name: "description", content: "Build your own lucky wheel, preview it and share a link." },
      { property: "og:title", content: "Custom wheel 自訂轉盤 — Playberry" },
      { property: "og:description", content: "Build your own lucky wheel, preview it and share a link." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tx, lang, ready } = useI18n();
  const { id } = Route.useSearch();
  const navigate = useNavigate();
  const [data, setData] = useState<WheelData>({ title: "", entries: ["", ""] });
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    if (!ready) return;
    if (id) void gameRepository.get(id).then((g) => { if (g?.kind === "wheel") setData(g.data); });
    else setData(defaultWheel(lang));
  }, [id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const clean: WheelData = { title: data.title.trim(), entries: data.entries.map((e) => e.trim()).filter(Boolean) };
  const valid = clean.title.length > 0 && isWheelData(clean);
  const setEntry = (i: number, v: string) => setData({ ...data, entries: data.entries.map((e, j) => (j === i ? v : e)) });

  const save = async () => {
    const saved = await gameRepository.save({ id: id ?? newId(), kind: "wheel", data: clean, updatedAt: Date.now() });
    toast.success(tx("Saved to My Games!", "已儲存到我的遊戲！"));
    if (!id) void navigate({ to: "/create/wheel", search: { id: saved.id }, replace: true });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold sm:text-4xl">🎡 {id ? tx("Edit wheel", "編輯轉盤") : tx("Create a wheel", "建立轉盤")}</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <section className="space-y-4">
          <div className="rounded-3xl bg-card p-5 shadow-pop">
            <label className="text-sm font-bold" htmlFor="wtitle">{tx("Title", "標題")}</label>
            <input id="wtitle" value={data.title} maxLength={60} onChange={(e) => setData({ ...data, title: e.target.value })}
              className="mt-1 w-full rounded-xl border-2 border-input bg-background px-3 py-2 font-bold outline-hidden focus:border-primary" />
            <p className="mt-4 text-sm font-bold">{tx("Entries", "項目")} ({clean.entries.length})</p>
            <ul className="mt-2 space-y-2">
              {data.entries.map((e, i) => (
                <li key={i} className="flex gap-2">
                  <input value={e} maxLength={30} onChange={(ev) => setEntry(i, ev.target.value)} aria-label={tx(`Entry ${i + 1}`, `項目 ${i + 1}`)}
                    className="min-w-0 flex-1 rounded-xl border-2 border-input bg-background px-3 py-2 outline-hidden focus:border-primary" />
                  <button onClick={() => setData({ ...data, entries: data.entries.filter((_, j) => j !== i) })} disabled={data.entries.length <= 2}
                    aria-label={tx("Remove entry", "刪除項目")} className="shrink-0 rounded-xl p-2 text-muted-foreground hover:bg-muted disabled:opacity-30"><Trash2 className="h-5 w-5" /></button>
                </li>
              ))}
            </ul>
            <Button variant="outline" className="mt-3 w-full gap-2 rounded-xl font-bold" disabled={data.entries.length >= 20}
              onClick={() => setData({ ...data, entries: [...data.entries, ""] })}><Plus className="h-4 w-4" />{tx("Add entry", "新增項目")}</Button>
          </div>
          <SaveShareBar onSave={save} canSave={valid} shareUrl={valid ? `${origin}/play/wheel?d=${encodeGame(clean)}` : ""} />
        </section>
        <section className="rounded-[2rem] bg-peach/40 p-5 sm:p-8">
          <p className="text-sm font-bold uppercase tracking-wide text-foreground/60">{tx("Live preview", "即時預覽")}</p>
          <h2 className="mb-4 text-2xl font-extrabold">{clean.title || "…"}</h2>
          {isWheelData(clean) ? <LuckyWheel key={clean.entries.join("|")} entries={clean.entries} /> : <p className="font-bold">{tx("Add at least 2 entries.", "至少需要 2 個項目。")}</p>}
        </section>
      </div>
    </main>
  );
}
