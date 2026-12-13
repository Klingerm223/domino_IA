import { normalizePips, tileKey } from "../domain/tile";
import type { PipValue, TrackObservation, UncertainReason } from "../domain/types";
import type { TrackerConfig } from "./config";

export type Reading =
  | { ok: true; pips: [PipValue, PipValue]; confidence: number }
  | { ok: false; reason: Exclude<UncertainReason, "unknown-origin">; pips?: [PipValue, PipValue]; confidence: number };

/** Avalia as últimas observações: duas metades lidas, leitura consistente e confiança suficiente. */
export function assessReading(observations: TrackObservation[], config: TrackerConfig): Reading {
  const recent = observations.slice(-config.stableFrames);
  const read = recent.flatMap((o) =>
    o.leftPips === undefined || o.rightPips === undefined
      ? []
      : [
          {
            pips: normalizePips(o.leftPips, o.rightPips),
            confidence: o.detectionConfidence * (o.readingConfidence ?? 0),
          },
        ],
  );
  const last = read.at(-1);
  if (!last || read.length < recent.length) return { ok: false, reason: "unreadable", confidence: 0 };
  const confidence = read.reduce((sum, r) => sum + r.confidence, 0) / read.length;
  if (new Set(read.map((r) => tileKey(...r.pips))).size > 1) return { ok: false, reason: "inconsistent-reading", confidence };
  if (confidence < config.minConfidence) return { ok: false, reason: "low-confidence", pips: last.pips, confidence };
  return { ok: true, pips: last.pips, confidence };
}
