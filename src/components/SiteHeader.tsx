import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Mascot } from "./Mascot";

export function LangToggle() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex rounded-full bg-muted p-1 text-sm font-bold" role="group" aria-label="Language / 語言">
      {(["zh", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-3 py-1 transition-colors ${lang === l ? "bg-card text-foreground shadow-pop" : "text-muted-foreground"}`}
        >
          {l === "zh" ? "中文" : "EN"}
        </button>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const { tx } = useI18n();
  const [open, setOpen] = useState(false);
  const links = [
    { to: "/", label: tx("Home", "首頁") },
    { to: "/play", label: tx("Games", "遊戲") },
    { to: "/create", label: tx("Create", "創作") },
    { to: "/my-games", label: tx("My Games", "我的遊戲") },
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <Mascot className="h-10 w-10" />
          <span className="font-display text-2xl font-extrabold tracking-tight text-peach-deep">Playberry</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="rounded-full px-4 py-2 font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{ className: "bg-butter text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangToggle />
          <button className="rounded-full p-2 hover:bg-muted md:hidden" onClick={() => setOpen(!open)} aria-label={tx("Menu", "選單")} aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="grid gap-1 border-t border-border/60 px-4 py-3 md:hidden">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} activeOptions={{ exact: l.to === "/" }}
              className="rounded-2xl px-4 py-3 text-lg font-bold" activeProps={{ className: "bg-butter" }}>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { tx } = useI18n();
  return (
    <footer className="mt-16 border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
      <p className="font-bold">Playberry 🍓 {tx("Play, learn and create together.", "一起玩、一起學、一起創作。")}</p>
      <p className="mt-1">{tx("Virtual rewards only. No real money, no personal data.", "只有虛擬獎勵，不涉及金錢，不收集個人資料。")}</p>
    </footer>
  );
}
