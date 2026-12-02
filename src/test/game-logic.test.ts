import { describe, expect, it } from "vitest";
import { decodeGame, encodeGame, quizScore, segmentAtPointer, starsFor, wheelTargetRotation } from "@/lib/game-logic";

describe("lucky wheel", () => {
  it("lands the pointer on the chosen segment", () => {
    for (const count of [2, 5, 8]) {
      for (let i = 0; i < count; i++) {
        const r = wheelTargetRotation(1234, i, count, 5, 0.5);
        expect(segmentAtPointer(r, count)).toBe(i);
        expect(r).toBeGreaterThanOrEqual(1234 + 360 * 4);
      }
    }
  });
});

describe("quiz", () => {
  it("counts only correct picks and awards stars", () => {
    const qs = [{ question: "a", options: ["x", "y"], answer: 1 }, { question: "b", options: ["x", "y"], answer: 0 }];
    expect(quizScore(qs, [1, 1])).toBe(1);
    expect(starsFor(2, 2)).toBe(3);
    expect(starsFor(0, 2)).toBe(0);
  });
});

describe("share links", () => {
  it("round-trips Chinese text", () => {
    const data = { title: "午餐吃什麼", entries: ["拉麵", "Pizza"] };
    expect(decodeGame(encodeGame(data))).toEqual(data);
    expect(decodeGame("%%%")).toBeNull();
  });
});

import { applySpin, rankPlayers, berryMood } from "@/lib/game-logic";
describe("points wheel", () => {
  const ps = [{ name: "A", color: "", icon: "", score: 0 }, { name: "B", color: "", icon: "", score: 0 }];
  it("adds points (negative too) and passes the turn", () => {
    let s = applySpin(ps, 0, 5);
    expect(s.players[0]!.score).toBe(5);
    expect(s.turn).toBe(1);
    s = applySpin(s.players, s.turn, -3);
    expect(s.players[1]!.score).toBe(-3);
    expect(s.turn).toBe(0);
  });
  it("ranks by score with shared places for ties", () => {
    const r = rankPlayers([{ ...ps[0]!, score: 2 }, { ...ps[1]!, score: 7 }, { name: "C", color: "", icon: "", score: 2 }]);
    expect(r.map((x) => [x.player.score, x.place])).toEqual([[7, 1], [2, 2], [2, 2]]);
  });
});

describe("strawberry character reactions", () => {
  it("smiles for positive points and celebrates more for bigger gains", () => {
    expect(berryMood(1)).toBe("happy");
    expect(berryMood(3)).toBe("happy");
    expect(berryMood(5)).toBe("joyful");
    expect(berryMood(10)).toBe("joyful");
  });
  it("looks sad for negative points and cries for bigger losses", () => {
    expect(berryMood(-1)).toBe("sad");
    expect(berryMood(-3)).toBe("sad");
    expect(berryMood(-5)).toBe("crying");
    expect(berryMood(-10)).toBe("crying");
  });
  it("waits for zero and visibly pushes the wheel while spinning", () => {
    expect(berryMood(null)).toBe("waiting");
    expect(berryMood(0)).toBe("waiting");
    expect(berryMood(10, true)).toBe("spinning");
  });
});
