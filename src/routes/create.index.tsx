import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/create/")({
  head: () => ({
    meta: [
      { title: "Create a game 創作遊戲 — Playberry" },
      { name: "description", content: "Make a custom lucky wheel or quiz, preview it and share a link." },
      { property: "og:title", content: "Create a game 創作遊戲 — Playberry" },
      { property: "og:description", content: "Make a custom lucky wheel or quiz, preview it and share a link." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tx } = useI18n();
  const items = [
    { to: "/create/wheel", emoji: "🎡", tone: "bg-peach", t: tx("Custom wheel", "自訂轉盤"), d: tx("Names, chores, rewards, topics…", "名字、工作分配、獎勵、主題…") },
    { to: "/create/quiz", emoji: "❓", tone: "bg-sky", t: tx("Custom quiz", "自訂測驗"), d: tx("Multiple-choice questions with stars.", "選擇題，答對拿星星。") },
  ] as const;
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-4xl font-extrabold">{tx("Create your own game", "創作你的遊戲")}</h1>
      <p className="mt-1 text-muted-foreground">{tx("Games are saved on this device. Share them with a link.", "遊戲會儲存在這台裝置上，可用連結分享。")}</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {items.map((i) => (
          <Link key={i.to} to={i.to} className={`rounded-[2rem] p-6 shadow-pop transition-transform hover:-translate-y-1 ${i.tone}`}>
            <span className="text-5xl">{i.emoji}</span>
            <h2 className="mt-3 text-2xl font-extrabold">{i.t}</h2>
            <p className="text-foreground/75">{i.d}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
