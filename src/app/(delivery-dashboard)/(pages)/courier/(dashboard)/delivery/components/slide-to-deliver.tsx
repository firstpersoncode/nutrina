"use client";

import { useRef, useState } from "react";

/** iOS lock-screen style slider. Drag fully right to confirm delivery. */
export function SlideToDeliver({
  onComplete,
  pending,
}: {
  onComplete: () => void;
  pending: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const KNOB = 56;

  function maxX() {
    const w = trackRef.current?.clientWidth ?? 300;
    return w - KNOB - 8;
  }

  function onPointerDown(e: React.PointerEvent) {
    if (pending) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(true);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const next = Math.min(maxX(), Math.max(0, e.clientX - rect.left - KNOB / 2));
    setX(next);
  }

  function onPointerUp() {
    if (!dragging) return;
    setDragging(false);
    if (x >= maxX() - 4) {
      onComplete();
      setX(maxX());
    } else {
      setX(0);
    }
  }

  const pct = maxX() > 0 ? x / maxX() : 0;

  return (
    <div
      ref={trackRef}
      className="relative h-16 select-none overflow-hidden rounded-full bg-gray-200"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <div
        className="absolute inset-y-0 left-0 rounded-full bg-brand/30"
        style={{ width: x + KNOB }}
      />
      <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-gray-500">
        {pending ? "Confirming…" : "Slide to mark delivered →"}
      </div>
      <button
        type="button"
        onPointerDown={onPointerDown}
        style={{ transform: `translateX(${x}px)`, opacity: 1 - pct * 0.2 }}
        className="absolute left-1 top-1 flex h-14 w-14 touch-none items-center justify-center rounded-full bg-brand text-2xl text-white shadow"
        aria-label="Slide to deliver"
      >
        ✓
      </button>
    </div>
  );
}
