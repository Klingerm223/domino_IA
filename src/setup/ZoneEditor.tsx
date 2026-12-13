import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Point, TableLayout } from "../domain/types";
import { layoutProblems } from "../domain/zones";

const symbols = { 1: "●", 2: "▲", 3: "■", 4: "◆" } as const;
const path = (points: Point[]) => points.map((p) => `${p.x * 100},${p.y * 100}`).join(" ");
const clamp = (v: number) => Math.min(1, Math.max(0, v));

interface Props {
  layout: TableLayout;
  editable?: boolean;
  onChange?: (layout: TableLayout) => void;
}

/** Zonas desenhadas sobre a prévia; os cantos podem ser arrastados ou movidos pelas setas. */
export function ZoneEditor({ layout, editable = false, onChange }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<string>();
  const [rejected, setRejected] = useState<string>();

  const move = (zoneIndex: number, pointIndex: number, to: Point) => {
    const zones = layout.zones.map((zone, i) =>
      i !== zoneIndex
        ? zone
        : { ...zone, polygon: zone.polygon.map((p, j) => (j === pointIndex ? { x: clamp(to.x), y: clamp(to.y) } : p)) },
    );
    const next = { ...layout, zones };
    const problem = layoutProblems(next)[0];
    setRejected(problem);
    if (!problem) onChange?.(next);
  };

  const onPointerMove = (event: PointerEvent, zoneIndex: number, pointIndex: number) => {
    const box = root.current?.getBoundingClientRect();
    if (dragging !== `${zoneIndex}-${pointIndex}` || !box?.width) return;
    move(zoneIndex, pointIndex, { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height });
  };

  const onKeyDown = (event: KeyboardEvent, zoneIndex: number, pointIndex: number) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    const point = layout.zones[zoneIndex]!.polygon[pointIndex]!;
    move(zoneIndex, pointIndex, { x: point.x + step[0]! * 0.02, y: point.y + step[1]! * 0.02 });
  };

  return (
    <div className="zones" ref={root}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polygon points={path(layout.center)} className="center" />
        {layout.zones.map((zone) => (
          <polygon key={zone.player} points={path(zone.polygon)} />
        ))}
      </svg>
      {layout.zones.map((zone) => {
        const x = zone.polygon.reduce((s, p) => s + p.x, 0) / zone.polygon.length;
        const y = zone.polygon.reduce((s, p) => s + p.y, 0) / zone.polygon.length;
        return (
          <span key={zone.player} className="zone-label" style={{ left: `${x * 100}%`, top: `${y * 100}%` }}>
            {symbols[zone.player]} {zone.player}
          </span>
        );
      })}
      {editable &&
        layout.zones.flatMap((zone, zoneIndex) =>
          zone.polygon.map((point, pointIndex) => (
            <button
              key={`${zone.player}-${pointIndex}`}
              type="button"
              className="handle"
              aria-label={`Canto ${pointIndex + 1} da zona do jogador ${zone.player}`}
              style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                setDragging(`${zoneIndex}-${pointIndex}`);
              }}
              onPointerMove={(e) => onPointerMove(e, zoneIndex, pointIndex)}
              onPointerUp={() => setDragging(undefined)}
              onKeyDown={(e) => onKeyDown(e, zoneIndex, pointIndex)}
            />
          )),
        )}
      {rejected && <p role="alert">⚠ {rejected}</p>}
    </div>
  );
}
