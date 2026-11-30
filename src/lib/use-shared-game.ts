import { useEffect, useState } from "react";
import { decodeGame } from "./game-logic";
import { gameRepository } from "./game-repository";

/** Loads a game from a share code (?d=) or a saved id (?id=); null while none/loading. */
export function useSharedGame<T>(kind: "wheel" | "quiz", search: { d?: string; id?: string }, guard: (v: unknown) => v is T) {
  const [game, setGame] = useState<T | null>(null);
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    setInvalid(false);
    if (search.d) {
      const v = decodeGame<unknown>(search.d);
      if (guard(v)) setGame(v); else { setGame(null); setInvalid(true); }
    } else if (search.id) {
      void gameRepository.get(search.id).then((g) => {
        if (g && g.kind === kind && guard(g.data)) setGame(g.data); else setInvalid(true);
      });
    } else setGame(null);
  }, [search.d, search.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return { game, invalid };
}

export function parseGameSearch(s: Record<string, unknown>): { d?: string; id?: string } {
  const out: { d?: string; id?: string } = {};
  if (typeof s["d"] === "string") out.d = s["d"];
  if (typeof s["id"] === "string") out.id = s["id"];
  return out;
}
