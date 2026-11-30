import { createFileRoute, Link } from "@tanstack/react-router";
import { GameFrame } from "@/components/GameFrame";
import { LuckyWheel } from "@/components/games/LuckyWheel";
import { isWheelData } from "@/lib/game-logic";
import { useI18n } from "@/lib/i18n";
import { defaultWheel } from "@/lib/presets";
import { parseGameSearch, useSharedGame } from "@/lib/use-shared-game";

export const Route = createFileRoute("/play/wheel")({
  validateSearch: parseGameSearch,
  head: () => ({
    meta: [
      { title: "Lucky Wheel 幸運轉盤 — Playberry" },
      { name: "description", content: "Spin a colourful wheel to pick names, tasks or virtual prizes." },
      { property: "og:title", content: "Lucky Wheel 幸運轉盤 — Playberry" },
      { property: "og:description", content: "Spin a colourful wheel to pick names, tasks or virtual prizes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tx, lang } = useI18n();
  const search = Route.useSearch();
  const { game, invalid } = useSharedGame("wheel", search, isWheelData);
  const data = game ?? defaultWheel(lang);
  return (
    <GameFrame tone="bg-peach/45" title={game ? data.title : tx("Lucky Wheel", "幸運轉盤")} subtitle={game ? tx("A custom wheel", "自訂轉盤") : data.title}>
      {invalid && <p className="mb-4 rounded-2xl bg-card p-3 font-bold">{tx("This link didn't work, so here's a sample wheel.", "這個連結無法開啟，先玩範例轉盤吧。")}</p>}
      <LuckyWheel key={data.entries.join("|")} entries={data.entries} />
      <p className="mt-6 text-center text-sm">
        <Link to="/create/wheel" className="font-bold text-primary underline">{tx("Make your own wheel →", "做一個自己的轉盤 →")}</Link>
      </p>
    </GameFrame>
  );
}
