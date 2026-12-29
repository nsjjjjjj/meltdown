"use client";

import { REACTIONS } from "../../lib/game/reactions";
import type { ScoreEvent } from "../../lib/game/score-events";
import { scoreReasons, type ScoreReason } from "../../lib/game/score-reasons";

const REACTION_COLORS = new Map(REACTIONS.map((reaction) => [reaction.id, reaction.colors] as const));

/** Two decimals at most: sums and products of shares carry float dust. */
const tidy = (value: number) => Number(value.toFixed(2));
const signed = (value: number) => `${value > 0 ? "+" : ""}${tidy(value).toLocaleString()}`;

function reasonAttrs(reason: ScoreReason): {
  readonly "data-kind": string;
  readonly "data-a"?: string;
  readonly "data-b"?: string;
} {
  if (reason.kind === "reaction") {
    if (reason.sourceId === "chain-burst") {
      return { "data-kind": "chain-burst" };
    }
    const colors = REACTION_COLORS.get(reason.sourceId as (typeof REACTIONS)[number]["id"]);
    if (colors) {
      return { "data-kind": "reaction", "data-a": colors[0], "data-b": colors[1] };
    }
  }
  return { "data-kind": reason.kind };
}

export function ScoreReasons({
  events,
  index,
}: {
  readonly events: readonly ScoreEvent[];
  readonly index: number;
}) {
  const reasons = scoreReasons(events, index);
  if (reasons.length === 0) return null;
  const currentEventId = events[index]?.id;
  const dense = reasons.length >= 7;

  return (
    <div className={`sr-board${dense ? " is-dense" : ""}`} aria-hidden="true">
      <ul className="sr-list">
        {reasons.map((reason) => {
          const isCurrent = Boolean(currentEventId && reason.lastEventId === currentEventId);
          const attrs = reasonAttrs(reason);
          return (
            <li className="sr-item" key={reason.key}>
              <span
                key={reason.lastEventId}
                className={`sr-tag${isCurrent ? " is-current" : ""}`}
                {...attrs}
              >
                <span className="sr-name">{reason.name}</span>
                <span className="sr-vals">
                  {reason.chips !== 0 && <em className="sr-val is-fuel">{signed(reason.chips)}</em>}
                  {reason.heat !== 0 && <em className="sr-val is-heat">{signed(reason.heat)}</em>}
                  {tidy(reason.factor) !== 1 && <strong className="sr-val is-factor">×{tidy(reason.factor)}</strong>}
                  {reason.coins !== 0 && <em className="sr-val is-coins">{signed(reason.coins)}¢</em>}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
