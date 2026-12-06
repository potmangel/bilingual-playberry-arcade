import { createFileRoute, Link } from "@tanstack/react-router";
import { Pencil, Play, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { encodeGame } from "@/lib/game-logic";
import { gameRepository, type SavedGame } from "@/lib/game-repository";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/my-games")({
  head: () => ({
    meta: [
      { title: "My games 我的遊戲 — Playberry" },
      { name: "description", content: "Games you created on this device." },
      { property: "og:title", content: "My games 我的遊戲 — Playberry" },
      { property: "og:description", content: "Games you created on this device." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tx } = useI18n();
  const [games, setGames] = useState<SavedGame[] | null>(null);
  useEffect(() => { void gameRepository.list().then((l) => setGames(l.filter((g) => g.kind === "quiz"))); }, []);

  const remove = async (g: SavedGame) => {
    if (!confirm(tx(`Delete "${g.data.title}"?`, `要刪除「${g.data.title}」嗎？`))) return;
    await gameRepository.remove(g.id);
    setGames((await gameRepository.list()).filter((g) => g.kind === "quiz"));
  };
  const share = async (g: SavedGame) => {
    const url = `${window.location.origin}/play/${g.kind}?d=${encodeGame(g.data)}`;
    try { await navigator.clipboard.writeText(url); toast.success(tx("Share link copied!", "分享連結已複製！")); }
    catch { toast.error(tx("Couldn't copy the link.", "無法複製連結。")); }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-4xl font-extrabold">{tx("My games", "我的遊戲")}</h1>
      <p className="mt-1 text-muted-foreground">{tx("Saved on this device only. Accounts are coming later.", "目前只儲存在這台裝置上，之後會推出帳號功能。")}</p>
      {games && games.length === 0 && (
        <div className="mt-8 rounded-3xl bg-card p-8 text-center shadow-pop">
          <p className="text-4xl">🌱</p>
          <p className="mt-2 font-bold">{tx("No games yet.", "還沒有遊戲。")}</p>
          <Link to="/create" className="btn-pop mt-4 inline-flex h-12 items-center bg-primary px-6 font-bold text-primary-foreground">{tx("Create one", "建立一個")}</Link>
        </div>
      )}
      <ul className="mt-6 space-y-3">
        {games?.map((g) => (
          <li key={g.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-card p-4 shadow-pop">
            <div className="flex min-w-0 items-center gap-3">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl ${g.kind === "wheel" ? "bg-peach" : "bg-sky"}`}>{g.kind === "wheel" ? "🎡" : "❓"}</span>
              <div className="min-w-0">
                <p className="truncate font-extrabold">{g.data.title}</p>
                <p className="text-sm text-muted-foreground">{g.kind === "wheel" ? tx(`${g.data.entries.length} entries`, `${g.data.entries.length} 個項目`) : tx(`${g.data.questions.length} questions`, `${g.data.questions.length} 題`)}</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-1">
              <Link to={"/play/quiz"} search={{ id: g.id }} aria-label={tx("Play", "開始玩")} className="rounded-xl p-2 hover:bg-muted"><Play className="h-5 w-5" /></Link>
              <Link to={"/create/quiz"} search={{ id: g.id }} aria-label={tx("Edit", "編輯")} className="rounded-xl p-2 hover:bg-muted"><Pencil className="h-5 w-5" /></Link>
              <button onClick={() => share(g)} className="rounded-xl px-2 text-sm font-bold hover:bg-muted">{tx("Share", "分享")}</button>
              <button onClick={() => remove(g)} aria-label={tx("Delete", "刪除")} className="rounded-xl p-2 text-destructive hover:bg-muted"><Trash2 className="h-5 w-5" /></button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
