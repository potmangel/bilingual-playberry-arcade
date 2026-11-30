import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Quiz } from "@/components/games/Quiz";
import { SaveShareBar } from "@/components/SaveShareBar";
import { Button } from "@/components/ui/button";
import { encodeGame, isQuizData, type QuizData, type QuizQuestion } from "@/lib/game-logic";
import { gameRepository, newId } from "@/lib/game-repository";
import { useI18n } from "@/lib/i18n";
import { defaultQuiz } from "@/lib/presets";

export const Route = createFileRoute("/create/quiz")({
  validateSearch: (s: Record<string, unknown>): { id?: string } => (typeof s["id"] === "string" ? { id: s["id"] } : {}),
  head: () => ({
    meta: [
      { title: "Custom quiz 自訂測驗 — Playberry" },
      { name: "description", content: "Write your own multiple-choice quiz, preview it and share a link." },
      { property: "og:title", content: "Custom quiz 自訂測驗 — Playberry" },
      { property: "og:description", content: "Write your own multiple-choice quiz, preview it and share a link." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const blankQ = (): QuizQuestion => ({ question: "", options: ["", "", "", ""], answer: 0 });
const input = "w-full min-w-0 rounded-xl border-2 border-input bg-background px-3 py-2 outline-hidden focus:border-primary";

function Page() {
  const { tx, lang, ready } = useI18n();
  const { id } = Route.useSearch();
  const navigate = useNavigate();
  const [data, setData] = useState<QuizData>({ title: "", questions: [blankQ()] });
  const [origin, setOrigin] = useState("");
  const [tab, setTab] = useState<"edit" | "preview">("edit");

  useEffect(() => {
    setOrigin(window.location.origin);
    if (!ready) return;
    if (id) void gameRepository.get(id).then((g) => { if (g?.kind === "quiz") setData(g.data); });
    else setData(defaultQuiz(lang));
  }, [id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const clean: QuizData = {
    title: data.title.trim(),
    questions: data.questions.map((q) => {
      const opts = q.options.map((o, i) => ({ o: o.trim(), i })).filter((x) => x.o);
      return { question: q.question.trim(), options: opts.map((x) => x.o), answer: Math.max(0, opts.findIndex((x) => x.i === q.answer)) };
    }),
  };
  const valid = clean.title.length > 0 && isQuizData(clean) && clean.questions.every((q, i) => q.question && data.questions[i]!.options[data.questions[i]!.answer]?.trim());
  const setQ = (i: number, q: Partial<QuizQuestion>) => setData({ ...data, questions: data.questions.map((x, j) => (j === i ? { ...x, ...q } : x)) });

  const save = async () => {
    const saved = await gameRepository.save({ id: id ?? newId(), kind: "quiz", data: clean, updatedAt: Date.now() });
    toast.success(tx("Saved to My Games!", "已儲存到我的遊戲！"));
    if (!id) void navigate({ to: "/create/quiz", search: { id: saved.id }, replace: true });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold sm:text-4xl">❓ {id ? tx("Edit quiz", "編輯測驗") : tx("Create a quiz", "建立測驗")}</h1>
      <div className="mt-4 flex gap-2 lg:hidden" role="tablist">
        {(["edit", "preview"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-5 py-2 font-bold ${tab === t ? "bg-butter shadow-pop" : "bg-muted"}`}>
            {t === "edit" ? tx("Edit", "編輯") : tx("Preview", "預覽")}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className={`space-y-4 ${tab === "edit" ? "" : "hidden lg:block"}`}>
          <div className="rounded-3xl bg-card p-5 shadow-pop">
            <label className="text-sm font-bold" htmlFor="qtitle">{tx("Quiz title", "測驗標題")}</label>
            <input id="qtitle" value={data.title} maxLength={60} onChange={(e) => setData({ ...data, title: e.target.value })} className={`${input} mt-1 font-bold`} />
          </div>
          {data.questions.map((q, i) => (
            <div key={i} className="rounded-3xl bg-card p-5 shadow-pop">
              <div className="flex items-center justify-between">
                <p className="font-extrabold">{tx(`Question ${i + 1}`, `第 ${i + 1} 題`)}</p>
                <button onClick={() => setData({ ...data, questions: data.questions.filter((_, j) => j !== i) })} disabled={data.questions.length <= 1}
                  aria-label={tx("Delete question", "刪除題目")} className="rounded-xl p-2 text-muted-foreground hover:bg-muted disabled:opacity-30"><Trash2 className="h-5 w-5" /></button>
              </div>
              <input value={q.question} maxLength={140} onChange={(e) => setQ(i, { question: e.target.value })} placeholder={tx("Type the question", "輸入題目")}
                aria-label={tx(`Question ${i + 1} text`, `第 ${i + 1} 題題目`)} className={`${input} mt-2`} />
              <p className="mt-3 text-xs font-bold text-muted-foreground">{tx("Tap ✓ to mark the right answer", "點 ✓ 標示正確答案")}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {q.options.map((o, k) => (
                  <div key={k} className="flex gap-2">
                    <button onClick={() => setQ(i, { answer: k })} aria-pressed={q.answer === k} aria-label={tx("Mark correct", "設為正確答案")}
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 ${q.answer === k ? "border-mint-deep bg-mint" : "border-input"}`}><Check className="h-5 w-5" /></button>
                    <input value={o} maxLength={60} onChange={(e) => setQ(i, { options: q.options.map((x, j) => (j === k ? e.target.value : x)) })}
                      placeholder={tx(`Option ${k + 1}`, `選項 ${k + 1}`)} aria-label={tx(`Option ${k + 1}`, `選項 ${k + 1}`)} className={input} />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <Button variant="outline" className="w-full gap-2 rounded-xl font-bold" disabled={data.questions.length >= 30}
            onClick={() => setData({ ...data, questions: [...data.questions, blankQ()] })}><Plus className="h-4 w-4" />{tx("Add question", "新增題目")}</Button>
          <SaveShareBar onSave={save} canSave={valid} shareUrl={valid ? `${origin}/play/quiz?d=${encodeGame(clean)}` : ""} />
        </section>
        <section className={`rounded-[2rem] bg-sky/40 p-5 sm:p-8 lg:sticky lg:top-24 lg:self-start ${tab === "preview" ? "" : "hidden lg:block"}`}>
          <p className="text-sm font-bold uppercase tracking-wide text-foreground/60">{tx("Preview", "預覽")}</p>
          <h2 className="mb-4 text-2xl font-extrabold">{clean.title || "…"}</h2>
          {valid ? <Quiz key={JSON.stringify(clean)} questions={clean.questions} /> : <p className="font-bold">{tx("Finish every question to preview.", "完成所有題目後即可預覽。")}</p>}
        </section>
      </div>
    </main>
  );
}
