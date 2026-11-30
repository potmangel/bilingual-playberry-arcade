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
