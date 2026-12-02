import { createFileRoute } from "@tanstack/react-router";
import { PointsWheel } from "@/components/games/PointsWheel";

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
  return <PointsWheel />;
}
