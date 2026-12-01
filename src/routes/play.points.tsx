import { createFileRoute } from "@tanstack/react-router";
import { GameFrame } from "@/components/GameFrame";
import { PointsWheel } from "@/components/games/PointsWheel";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/play/points")({
  head: () => ({
    meta: [
      { title: "Points Wheel 分數轉盤 — Playberry" },
      { name: "description", content: "Add players, take turns spinning for points and keep score until you end the game." },
      { property: "og:title", content: "Points Wheel 分數轉盤 — Playberry" },
      { property: "og:description", content: "Add players, take turns spinning for points and keep score until you end the game." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tx } = useI18n();
  return (
    <GameFrame tone="bg-mint/45" title={tx("Points Wheel", "分數轉盤")} subtitle={tx("Take turns spinning — the wheel keeps score for everyone.", "輪流轉轉盤，自動幫每位玩家記分。")}>
      <PointsWheel />
    </GameFrame>
  );
}
