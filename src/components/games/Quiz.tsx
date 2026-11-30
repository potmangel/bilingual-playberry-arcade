import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { quizScore, starsFor, type QuizQuestion } from "@/lib/game-logic";

const TONES = ["bg-peach", "bg-sky", "bg-lavender", "bg-butter"];

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const { tx } = useI18n();
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const q = questions[step];
  const picked = picks[step];
  const done = step >= questions.length;

  if (questions.length === 0) return <p>{tx("Add a question to start.", "請先新增題目。")}</p>;

  if (done || !q) {
    const score = quizScore(questions, picks);
    const stars = starsFor(score, questions.length);
    return (
      <div className="rounded-3xl bg-card p-8 text-center shadow-pop">
        <p className="text-5xl" aria-label={`${stars} stars`}>{"⭐".repeat(stars) || "🌱"}</p>
        <h2 className="mt-3 text-3xl font-extrabold">{tx(`You got ${score} / ${questions.length}`, `答對 ${score} / ${questions.length} 題`)}</h2>
        <p className="mt-1 text-muted-foreground">{stars === 3 ? tx("Amazing!", "太厲害了！") : tx("Great try, play again!", "很棒的嘗試，再玩一次！")}</p>
        <Button className="btn-pop mt-6 h-12 px-8 text-lg font-bold" onClick={() => { setStep(0); setPicks([]); }}>
          {tx("Play again", "再玩一次")}
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-card p-5 shadow-pop sm:p-8">
      <div className="flex items-center justify-between text-sm font-bold text-muted-foreground">
        <span>{tx(`Question ${step + 1} of ${questions.length}`, `第 ${step + 1} / ${questions.length} 題`)}</span>
        <span>✅ {quizScore(questions.slice(0, step), picks)}</span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(step / questions.length) * 100}%` }} />
      </div>
      <h2 className="mt-6 text-2xl font-extrabold sm:text-3xl">{q.question}</h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {q.options.map((o, i) => {
          const state = picked === undefined ? "" : i === q.answer ? "ring-4 ring-mint-deep" : i === picked ? "opacity-60 ring-4 ring-destructive" : "opacity-60";
          return (
            <button key={i} disabled={picked !== undefined}
              onClick={() => { const next = [...picks]; next[step] = i; setPicks(next); }}
              className={`btn-pop rounded-2xl! px-5 py-4 text-left text-lg font-bold ${TONES[i % 4]} ${state}`}>
              {o}
              {picked !== undefined && i === q.answer && " ✔"}
            </button>
          );
        })}
      </div>
      {picked !== undefined && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
          <p className="text-xl font-extrabold">{picked === q.answer ? tx("Correct! 🎉", "答對了！🎉") : tx("Not quite 💪", "差一點點 💪")}</p>
          <Button className="btn-pop h-12 px-8 font-bold" onClick={() => setStep(step + 1)}>
            {step + 1 === questions.length ? tx("See results", "看結果") : tx("Next", "下一題")}
          </Button>
        </div>
      )}
    </div>
  );
}
