import type { ScoreEvent } from "./score-events";

/** One line of "why did it climb": everything a single source has given so far in this hand. */
export interface ScoreReason {
  readonly key: string;
  readonly name: string;
  readonly kind: NonNullable<ScoreEvent["sourceKind"]>;
  /** The reaction, core, or catalyst behind it. */
  readonly sourceId: string;
  /** Fuel and additive heat are sums, `factor` is a product. */
  readonly chips: number;
  readonly heat: number;
  readonly factor: number;
  readonly coins: number;
  /** The event that touched it last, so the newest one can light up. */
  readonly lastEventId: string;
}

/** Whether a step needs its name said: a card's own number and the pattern's base explain themselves. */
export function isNamedStep(event: ScoreEvent): boolean {
  return event.type.endsWith("-effect") && Boolean(event.value || event.multiplier || event.reward);
}

/** What has raised the score up to and including the step at `index`, in the order it first showed up. */
export function scoreReasons(events: readonly ScoreEvent[], index: number): readonly ScoreReason[] {
  const reasons = new Map<string, ScoreReason>();
  for (const event of events.slice(0, index + 1)) {
    if (!isNamedStep(event)) continue;
    const kind = event.sourceKind ?? "card";
    const sourceId = event.sourceEffectId ?? event.label;
    const key = `${kind}:${sourceId}:${event.label}`;
    const before = reasons.get(key);
    const multiplied = event.multiplierMode === "multiplicative";
    reasons.set(key, {
      key,
      name: event.label,
      kind,
      sourceId,
      chips: (before?.chips ?? 0) + (event.value ?? 0),
      heat: (before?.heat ?? 0) + (multiplied ? 0 : event.multiplier ?? 0),
      factor: (before?.factor ?? 1) * (multiplied ? event.multiplier ?? 1 : 1),
      coins: (before?.coins ?? 0) + (event.reward ?? 0),
      lastEventId: event.id,
    });
  }
  return [...reasons.values()];
}
