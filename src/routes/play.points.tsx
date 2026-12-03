import { createFileRoute } from "@tanstack/react-router";
import { PointsWheel } from "@/components/games/PointsWheel";

export const Route = createFileRoute("/play/points")({
  head: () => ({
    meta: [
      { title: "Points Wheel 分數轉盤 — Playberry" },
      { name: "description", content: "Spin for points in a playful strawberry farm with a pink character that celebrates wins and reacts to losses. Customize players and wheel scores." },
      { property: "og:title", content: "Points Wheel 分數轉盤 — Playberry" },
      { property: "og:description", content: "A strawberry-farm points wheel with expressive pink character reactions, custom scores and a running player scoreboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <PointsWheel />;
}
