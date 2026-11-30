import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { GAMES } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Playberry 玩莓 — Play, learn & create mini games" },
      { name: "description", content: "Free bilingual mini games for kids and classrooms. Spin a wheel, collect stickers, take quizzes and make your own." },
      { property: "og:title", content: "Playberry — Play, learn & create mini games" },
      { property: "og:description", content: "Free bilingual mini games for kids and classrooms." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function GameCard({ g }: { g: (typeof GAMES)[number] }) {
  const { tx } = useI18n();
  return (
    <Link to={g.to} className={`group flex flex-col rounded-[1.75rem] p-5 shadow-pop transition-transform hover:-translate-y-1 ${g.tone}`}>
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-card text-4xl shadow-pop">{g.emoji}</span>
      <h3 className="mt-4 text-2xl font-extrabold">{tx(g.en, g.zh)}</h3>
      <p className="mt-1 flex-1 text-foreground/75">{tx(g.descEn, g.descZh)}</p>
      <span className="mt-4 inline-flex items-center gap-1 font-bold">
        {tx("Play now", "開始玩")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function Index() {
  const { tx } = useI18n();
  return (
    <main className="mx-auto max-w-6xl px-4">
      <section className="grid items-center gap-8 py-10 md:grid-cols-2 md:py-16">
        <div className="text-center md:text-left">
          <span className="inline-flex items-center gap-1 rounded-full bg-butter px-4 py-1.5 text-sm font-bold">
            <Sparkles className="h-4 w-4" /> {tx("Free · No sign-in needed", "免費・免登入")}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] sm:text-6xl">
            {tx("Play, learn &", "一起玩、一起學、")}
            <span className="block text-peach-deep">{tx("create together!", "一起創作！")}</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            {tx("Cute mini games for kids, students and teachers. Spin a wheel, collect stickers, take a quiz, or make your own game in a minute.",
              "給小朋友、學生和老師的可愛小遊戲。轉轉盤、收集貼紙、做測驗，或一分鐘做出自己的遊戲。")}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link to="/play" className="btn-pop inline-flex h-14 items-center bg-primary px-8 text-lg font-extrabold text-primary-foreground">
              {tx("Start playing", "開始玩")}
            </Link>
            <Link to="/create" className="btn-pop inline-flex h-14 items-center bg-card px-8 text-lg font-extrabold">
              {tx("Make a game", "做遊戲")}
            </Link>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-sm">
          <div className="absolute inset-4 rounded-full bg-peach/40" />
          <div className="absolute right-2 top-6 grid h-16 w-16 place-items-center rounded-2xl bg-sky text-3xl shadow-pop animate-float">🎡</div>
          <div className="absolute bottom-10 left-0 grid h-14 w-14 place-items-center rounded-2xl bg-lavender text-2xl shadow-pop animate-float [animation-delay:1s]">⭐</div>
          <div className="absolute bottom-4 right-8 grid h-14 w-14 place-items-center rounded-2xl bg-butter text-2xl shadow-pop animate-float [animation-delay:2s]">🧩</div>
          <Mascot className="relative h-full w-full p-10" />
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2" aria-label={tx("Categories", "分類")}>
        {(["play", "learn"] as const).map((cat) => (
          <div key={cat} className={`rounded-[2rem] p-6 ${cat === "play" ? "bg-peach/45" : "bg-sky/45"}`}>
            <h2 className="font-display text-4xl font-extrabold tracking-wide">{cat === "play" ? "PLAY" : "LEARN"}</h2>
            <p className="text-foreground/70">{cat === "play" ? tx("Party picks and surprise fun", "抽籤派對、驚喜樂趣") : tx("Quizzes and memory practice", "測驗與記憶練習")}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {GAMES.filter((g) => g.cat === cat).map((g) => (
                <Link key={g.slug} to={g.to} className="flex items-center gap-3 rounded-2xl bg-card p-3 font-bold shadow-pop hover:-translate-y-0.5 transition-transform">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl ${g.tone}`}>{g.emoji}</span>
                  {tx(g.en, g.zh)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-14">
        <h2 className="text-3xl font-extrabold">{tx("Popular games", "熱門遊戲")} 🔥</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {GAMES.map((g) => <GameCard key={g.slug} g={g} />)}
        </div>
      </section>

      <section className="mt-14 grid items-center gap-6 rounded-[2rem] bg-lavender/50 p-6 sm:p-10 md:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h2 className="text-3xl font-extrabold sm:text-4xl">{tx("Create your own game", "創作你的遊戲")} ✏️</h2>
          <p className="mt-2 max-w-xl text-foreground/75">
            {tx("Type in names or questions, preview it, save it, and share a link with your class. No account needed.",
              "輸入名字或題目，預覽、儲存，再把連結分享給全班。不用註冊帳號。")}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/create/wheel" className="btn-pop inline-flex h-14 items-center gap-2 bg-card px-6 text-lg font-extrabold">🎡 {tx("Custom wheel", "自訂轉盤")}</Link>
          <Link to="/create/quiz" className="btn-pop inline-flex h-14 items-center gap-2 bg-card px-6 text-lg font-extrabold">❓ {tx("Custom quiz", "自訂測驗")}</Link>
        </div>
      </section>
    </main>
  );
}
