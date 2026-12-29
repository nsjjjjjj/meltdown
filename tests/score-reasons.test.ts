import assert from "node:assert/strict";
import test from "node:test";
import type { ScoreEvent } from "../lib/game/score-events";
import { scoreReasons } from "../lib/game/score-reasons";

const step = (id: string, event: Partial<ScoreEvent>): ScoreEvent => ({
  id, type: "reaction-effect", label: "", description: "", operation: "add-chips", emphasis: "normal", sourceKind: "reaction",
  currentTotal: 0, currentChips: 0, currentMultiplier: 0, currentXMultiplier: 1, ...event,
});

const EVENTS = [
  step("1", { type: "base-score", label: "패턴 기본 출력", value: 45, multiplier: 4, sourceKind: "pattern" }),
  step("2", { type: "card-score", label: "빨강 2", value: 2, sourceKind: "card" }),
  step("3", { label: "맹독 폭발", sourceEffectId: "toxic-blast", value: 6 }),
  step("4", { label: "과부하", sourceEffectId: "overcharge", value: 3, multiplier: 1.06, multiplierMode: "multiplicative" }),
  step("5", { label: "맹독 폭발", sourceEffectId: "toxic-blast", value: 6 }),
  step("6", { label: "과부하", sourceEffectId: "overcharge", multiplier: 1.5, multiplierMode: "multiplicative" }),
  step("7", { type: "joker-effect", label: "연쇄 거미", sourceEffectId: "spider", sourceKind: "mod", multiplier: 3, multiplierMode: "additive" }),
  step("8", { label: "증기 폭풍", sourceEffectId: "steam-burst" }),
];

test("the pattern, plain cards, and steps that gave nothing are not reasons", () => {
  assert.deepEqual(scoreReasons(EVENTS, 1), []);
  assert.deepEqual(scoreReasons(EVENTS, 7).map(({ name }) => name), ["맹독 폭발", "과부하", "연쇄 거미"]);
});

test("one source adds up: fuel and heat as sums, factors as a product", () => {
  const [toxic, over, spider] = scoreReasons(EVENTS, 7);
  assert.equal(toxic.chips, 12);
  assert.equal(over.chips, 3);
  assert.ok(Math.abs(over.factor - 1.59) < 1e-9);
  assert.equal(spider.heat, 3);
  assert.equal(spider.factor, 1);
});

test("only what has happened so far shows, and the latest step marks its reason", () => {
  assert.deepEqual(scoreReasons(EVENTS, 3).map(({ name, chips }) => [name, chips]), [["맹독 폭발", 6], ["과부하", 3]]);
  assert.equal(scoreReasons(EVENTS, 4)[0].lastEventId, "5");
});
