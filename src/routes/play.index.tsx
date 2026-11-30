import { createFileRoute, Link } from "@tanstack/react-router";
import { GAMES } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/play/")({
  head: () => ({
    meta: [
      { title: "All games 所有遊戲 — Playberry" },
      { name: "description", content: "Pick a Playberry mini game: Lucky Wheel, Gacha Time, Quiz Time or Match Up." },
      { property: "og:title", content: "All games 所有遊戲 — Playberry" },
      { property: "og:description", content: "Pick a Playberry mini game: Lucky Wheel, Gacha Time, Quiz Time or Match Up." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlayIndex,
});

function PlayIndex() {
  const { tx } = useI18n();
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-extrabold">{tx("All games", "所有遊戲")}</h1>
      <p className="mt-1 text-muted-foreground">{tx("Tap a game to start. No sign-in needed!", "點一個遊戲就能開始，不用登入！")}</p>
      {(["play", "learn"] as const).map((cat) => (
        <section key={cat} className="mt-8">
          <h2 className="font-display text-2xl font-extrabold tracking-wide">{cat === "play" ? "PLAY" : "LEARN"}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {GAMES.filter((g) => g.cat === cat).map((g) => (
              <Link key={g.slug} to={g.to} className={`flex items-center gap-4 rounded-[1.75rem] p-5 shadow-pop transition-transform hover:-translate-y-1 ${g.tone}`}>
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-card text-4xl">{g.emoji}</span>
                <span className="min-w-0">
                  <span className="block text-2xl font-extrabold">{tx(g.en, g.zh)}</span>
                  <span className="block text-foreground/75">{tx(g.descEn, g.descZh)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
