import { useRef } from "react";
import { invalidate } from "@react-three/fiber";

// Drag se ghumane ke liye
export function useSpin(onTurn, { px = 180, snap = Math.round } = {}) {
  const turn = useRef(0);
  const drag = useRef(null);
  const set = (v) => {
    turn.current = v;
    invalidate();
    onTurn?.(v);
  };
  const up = () => {
    if (drag.current && onTurn) set(snap(turn.current));
    drag.current = null;
  };
  return {
    turn,
    set,
    handlers: {
      onPointerDown: (e) => {
        drag.current = { x: e.clientX, start: turn.current };
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove: (e) => {
        if (drag.current) set(drag.current.start - (e.clientX - drag.current.x) / px);
      },
      onPointerUp: up,
      onPointerCancel: up,
    },
  };
}