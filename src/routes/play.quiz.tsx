import { createFileRoute, Link } from "@tanstack/react-router";
import { GameFrame } from "@/components/GameFrame";
import { Quiz } from "@/components/games/Quiz";
import { isQuizData } from "@/lib/game-logic";
import { useI18n } from "@/lib/i18n";
import { defaultQuiz } from "@/lib/presets";
import { parseGameSearch, useSharedGame } from "@/lib/use-shared-game";

export const Route = createFileRoute("/play/quiz")({
  validateSearch: parseGameSearch,
  head: () => ({
    meta: [
      { title: "Quiz Time 測驗時間 — Playberry" },
      { name: "description", content: "Answer fun questions, see right answers and earn stars." },
      { property: "og:title", content: "Quiz Time 測驗時間 — Playberry" },
      { property: "og:description", content: "Answer fun questions, see right answers and earn stars." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tx, lang } = useI18n();
  const search = Route.useSearch();
  const { game, invalid } = useSharedGame("quiz", search, isQuizData);
  const data = game ?? defaultQuiz(lang);
  return (
    <GameFrame tone="bg-sky/45" title={game ? data.title : tx("Quiz Time", "測驗時間")} subtitle={game ? tx("A custom quiz", "自訂測驗") : data.title}>
      {invalid && <p className="mb-4 rounded-2xl bg-card p-3 font-bold">{tx("This link didn't work, so here's a sample quiz.", "這個連結無法開啟，先玩範例測驗吧。")}</p>}
      <Quiz key={data.title + lang} questions={data.questions} />
      <p className="mt-6 text-center text-sm">
        <Link to="/create/quiz" className="font-bold text-primary underline">{tx("Make your own quiz →", "做一份自己的測驗 →")}</Link>
      </p>
    </GameFrame>
  );
}
