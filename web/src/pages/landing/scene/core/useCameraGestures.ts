import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { cameraInteraction, markCameraClickSuppressed, markCameraZoom } from "./interactionState";

type PointerPoint = { x: number; y: number };

type CameraGestureOptions = {
  enabled: boolean;
  onPan: (dx: number, dy: number, ndcX: number, ndcY: number) => void;
  onZoom: (factor: number, ndcX: number, ndcY: number) => void;
};

const DRAG_THRESHOLD = 6;
const PINCH_FACTOR_MIN = 0.55;
const PINCH_FACTOR_MAX = 1.8;
const WHEEL_FACTOR_MIN = 0.74;
const WHEEL_FACTOR_MAX = 1.35;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function useCameraGestures({ enabled, onPan, onZoom }: CameraGestureOptions) {
  const gl = useThree((state) => state.gl);
  const handlers = useRef({ onPan, onZoom });
  handlers.current.onPan = onPan;
  handlers.current.onZoom = onZoom;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  useEffect(() => {
    const el = gl.domElement;
    if (!el) return;

    el.style.touchAction = "none";

    const pointers = new Map<number, PointerPoint>();
    let lastSingle: PointerPoint | null = null;
    let lastPinchDistance = 0;
    let lastPinchMid: PointerPoint | null = null;
    let downPos: PointerPoint | null = null;
    let movedDistance = 0;
    let dragging = false;

    const toNdc = (x: number, y: number) => {
      const rect = el.getBoundingClientRect();
      return {
        x: rect.width ? ((x - rect.left) / rect.width) * 2 - 1 : 0,
        y: rect.height ? -(((y - rect.top) / rect.height) * 2 - 1) : 0,
      };
    };

    const beginDrag = () => {
      if (dragging) return;
      dragging = true;
      cameraInteraction.dragging = true;
      el.style.cursor = "grabbing";
    };

    const finishDrag = () => {
      if (dragging) markCameraClickSuppressed();
      dragging = false;
      cameraInteraction.dragging = false;
      el.style.cursor = "grab";
      downPos = null;
      movedDistance = 0;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!enabledRef.current) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size === 1) {
        lastSingle = { x: event.clientX, y: event.clientY };
        downPos = { x: event.clientX, y: event.clientY };
        movedDistance = 0;
      } else if (pointers.size === 2) {
        const [a, b] = Array.from(pointers.values());
        lastPinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
        lastPinchMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        beginDrag();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (!enabledRef.current) return;

      if (pointers.size === 1 && lastSingle) {
        const dx = event.clientX - lastSingle.x;
        const dy = event.clientY - lastSingle.y;
        lastSingle = { x: event.clientX, y: event.clientY };

        if (downPos) {
          movedDistance += Math.hypot(dx, dy);
          if (!dragging && movedDistance > DRAG_THRESHOLD) beginDrag();
        }

        if (dragging && (dx !== 0 || dy !== 0)) {
          const n = toNdc(event.clientX, event.clientY);
          handlers.current.onPan(dx, dy, n.x, n.y);
        }
        return;
      }

      if (pointers.size >= 2) {
        const [a, b] = Array.from(pointers.values());
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };

        if (lastPinchDistance > 0 && distance > 0) {
          const factor = clamp(distance / lastPinchDistance, PINCH_FACTOR_MIN, PINCH_FACTOR_MAX);
          const n = toNdc(mid.x, mid.y);
          markCameraZoom();
          handlers.current.onZoom(factor, n.x, n.y);
        }

        if (lastPinchMid) {
          const pdx = mid.x - lastPinchMid.x;
          const pdy = mid.y - lastPinchMid.y;
          if (pdx !== 0 || pdy !== 0) {
            const n = toNdc(mid.x, mid.y);
            handlers.current.onPan(pdx, pdy, n.x, n.y);
          }
        }

        lastPinchDistance = distance;
        lastPinchMid = mid;
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.delete(event.pointerId);

      if (pointers.size === 1) {
        const [only] = Array.from(pointers.values());
        lastSingle = { x: only.x, y: only.y };
        lastPinchDistance = 0;
        lastPinchMid = null;
      } else if (pointers.size === 0) {
        finishDrag();
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (!enabledRef.current) return;
      event.preventDefault();
      const factor = clamp(Math.exp(-event.deltaY * 0.0014), WHEEL_FACTOR_MIN, WHEEL_FACTOR_MAX);
      const n = toNdc(event.clientX, event.clientY);
      markCameraZoom();
      handlers.current.onZoom(factor, n.x, n.y);
    };

    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("blur", finishDrag);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.style.cursor = "grab";

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("blur", finishDrag);
      el.removeEventListener("wheel", onWheel);
      cameraInteraction.dragging = false;
      el.style.cursor = "";
    };
  }, [gl]);
}
