import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

export function GameFrame({ title, subtitle, tone, children }: { title: string; subtitle: string; tone: string; children: ReactNode }) {
  const { tx } = useI18n();
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <Link to="/play" className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-bold text-muted-foreground hover:bg-muted">
        <ArrowLeft className="h-4 w-4" /> {tx("All games", "所有遊戲")}
      </Link>
      <div className={`mt-4 rounded-[2rem] p-5 sm:p-8 ${tone}`}>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        <p className="mt-1 text-foreground/70">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
