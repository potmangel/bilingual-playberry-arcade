import { createFileRoute } from "@tanstack/react-router";
import { GameFrame } from "@/components/GameFrame";
import { MatchUp } from "@/components/games/MatchUp";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/play/match")({
  head: () => ({
    meta: [
      { title: "Match Up 配對遊戲 — Playberry" },
      { name: "description", content: "Flip cards to match pictures with words in English or Chinese." },
      { property: "og:title", content: "Match Up 配對遊戲 — Playberry" },
      { property: "og:description", content: "Flip cards to match pictures with words in English or Chinese." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tx } = useI18n();
  return (
    <GameFrame tone="bg-butter/50" title={tx("Match Up", "配對遊戲")} subtitle={tx("Train your memory and words.", "練習記憶力和詞彙。")}>
      <MatchUp />
    </GameFrame>
  );
}
