import { tileKey } from "../domain/tile";
import type {
  Box,
  FrameResult,
  MoveEvent,
  Point,
  TableLayout,
  TileDetection,
  TileTrack,
  UncertainEvent,
} from "../domain/types";
import { contains, zoneAt } from "../domain/zones";
import { assessReading } from "./confirm";
import { defaultTrackerConfig, type TrackerConfig } from "./config";

export type TrackerEvent = { type: "move"; move: MoveEvent } | { type: "uncertain"; event: UncertainEvent };

export interface TrackerOptions {
  matchId: string;
  layout: TableLayout;
  config?: TrackerConfig;
  /** Pedras já registradas, ao recuperar uma partida. */
  registered?: MoveEvent[];
  createId?: () => string;
}

export interface Tracker {
  update(frame: FrameResult): TrackerEvent[];
  readonly tracks: readonly TileTrack[];
}

interface Track extends TileTrack {
  missed: number;
}

const center = ([x1, y1, x2, y2]: Box): Point => ({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 });
const distance = (a: Box, b: Box) => Math.hypot(center(a).x - center(b).x, center(a).y - center(b).y);

function iou(a: Box, b: Box): number {
  const width = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
  const height = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  if (width <= 0 || height <= 0) return 0;
  const shared = width * height;
  return shared / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - shared);
}

export function createTracker(options: TrackerOptions): Tracker {
  const { matchId, layout, config = defaultTrackerConfig, createId = () => crypto.randomUUID() } = options;
  const registered = new Set((options.registered ?? []).map((m) => tileKey(m.leftPips, m.rightPips)));
  let sequence = Math.max(0, ...(options.registered ?? []).map((m) => m.sequence));
  let tracks: Track[] = [];

  /** Casa os pares mais prováveis primeiro, para duas pedras próximas não trocarem de rastro. */
  function associate(detections: TileDetection[]) {
    const pairs = tracks
      .flatMap((track) =>
        detections.map((detection) => {
          const last = track.observations.at(-1)!;
          const overlap = iou(last.box, detection.box);
          const gap = distance(last.box, detection.box);
          // Cada pedra é única: a mesma leitura identifica o rastro mesmo depois de um salto grande.
          const read = track.observations.findLast((o) => o.leftPips !== undefined && o.rightPips !== undefined);
          const samePips =
            read !== undefined &&
            detection.leftPips !== undefined &&
            detection.rightPips !== undefined &&
            tileKey(read.leftPips!, read.rightPips!) === tileKey(detection.leftPips, detection.rightPips);
          const possible = overlap > 0 || gap <= config.matchDistance || samePips;
          return { track, detection, possible, score: overlap + (samePips ? 0.5 : 0) - gap };
        }),
      )
      .filter((pair) => pair.possible)
      .sort((a, b) => b.score - a.score);

    const matched = new Map<Track, TileDetection>();
    const used = new Set<TileDetection>();
    for (const { track, detection } of pairs) {
      if (matched.has(track) || used.has(detection)) continue;
      matched.set(track, detection);
      used.add(detection);
    }
    return { matched, unmatched: detections.filter((d) => !used.has(d)) };
  }

  function evaluate(track: Track, at: number): TrackerEvent | undefined {
    if (track.status !== "tracking" || track.stableFrames < config.stableFrames) return;
    const position = center(track.observations.at(-1)!.box);
    if (!contains(layout.center, position)) return;

    const reading = assessReading(track.observations, config);
    const givenUp = track.stableFrames >= config.giveUpFrames;
    if (reading.ok) {
      const key = tileKey(...reading.pips);
      if (registered.has(key)) {
        // Pedra antiga movida ou reencontrada depois de ficar coberta.
        track.status = "discarded";
        return;
      }
      if (track.originPlayer !== undefined) {
        registered.add(key);
        track.status = "confirmed";
        sequence += 1;
        return {
          type: "move",
          move: {
            id: createId(),
            matchId,
            player: track.originPlayer,
            leftPips: reading.pips[0],
            rightPips: reading.pips[1],
            sequence,
            confidence: reading.confidence,
            playedAt: at,
          },
        };
      }
    } else if (!givenUp) {
      return;
    }

    track.status = "uncertain";
    return {
      type: "uncertain",
      event: {
        id: createId(),
        matchId,
        at,
        reason: reading.ok ? "unknown-origin" : reading.reason,
        player: track.originPlayer,
        pips: reading.pips,
        confidence: reading.confidence,
      },
    };
  }

  return {
    update({ capturedAt, detections }) {
      const { matched, unmatched } = associate(detections);

      for (const track of tracks) {
        const detection = matched.get(track);
        if (!detection) {
          track.missed += 1;
          continue;
        }
        const previous = track.observations.at(-1)!;
        const still = distance(previous.box, detection.box) <= config.stillDistance;
        track.missed = 0;
        track.stableFrames = still ? track.stableFrames + 1 : 1;
        track.observations.push({ ...detection, capturedAt });
        if (track.observations.length > config.giveUpFrames) track.observations.shift();
      }

      // Pedras já na mesa ficam guardadas mesmo cobertas; rastros não resolvidos expiram.
      tracks = tracks.filter((t) => t.status !== "tracking" || t.missed <= config.maxMissedFrames);
      for (const detection of unmatched) {
        const id = createId();
        tracks.push({
          id,
          originPlayer: zoneAt(layout.zones, center(detection.box)),
          observations: [{ ...detection, capturedAt }],
          stableFrames: 1,
          status: "tracking",
          missed: 0,
        });
      }
      tracks = tracks.filter((t) => t.status === "tracking" || t.missed <= config.maxMissedFrames * 4);

      return tracks.filter((t) => t.missed === 0).flatMap((t) => evaluate(t, capturedAt) ?? []);
    },
    get tracks() {
      return tracks;
    },
  };
}
