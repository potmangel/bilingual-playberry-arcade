import { createFileRoute } from "@tanstack/react-router";
import { GameFrame } from "@/components/GameFrame";
import { Gacha } from "@/components/games/Gacha";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/play/gacha")({
  head: () => ({
    meta: [
      { title: "Gacha Time 扭蛋時間 — Playberry" },
      { name: "description", content: "Turn the capsule machine and collect cute virtual stickers." },
      { property: "og:title", content: "Gacha Time 扭蛋時間 — Playberry" },
      { property: "og:description", content: "Turn the capsule machine and collect cute virtual stickers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tx } = useI18n();
  return (
    <GameFrame tone="bg-lavender/50" title={tx("Gacha Time", "扭蛋時間")} subtitle={tx("Free play tokens, cute stickers. Just for fun!", "免費遊戲幣，可愛貼紙，純粹好玩！")}>
      <Gacha />
    </GameFrame>
  );
}
