import { createFileRoute } from "@tanstack/react-router";
import { PointsWheel } from "@/components/games/PointsWheel";

export const Route = createFileRoute("/play/points")({
  head: () => ({
    meta: [
      { title: "Points Wheel 分數轉盤 — Playberry" },
      { name: "description", content: "Choose a Classic or Strawberry Farm theme, spin for points with an animated pink character, and customize players and wheel scores." },
      { property: "og:title", content: "Points Wheel 分數轉盤 — Playberry" },
      { property: "og:description", content: "A themed points wheel with an animated pink character, custom scores and a running player scoreboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <PointsWheel />;
}
