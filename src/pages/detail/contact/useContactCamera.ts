import { useCallback, useRef } from "react";
import type { MutableRefObject } from "react";

export const CONTACT_MIN_ZOOM = 0.6;
export const CONTACT_MAX_ZOOM = 2.2;
export const CONTACT_PAN_LIMIT = 6;
export const CONTACT_GROUND_Y = -1.45;
const ZOOM_STEP = 1.16;

export type ContactCameraState = {
  panX: number;
  panZ: number;
  zoom: number;
};

export type ContactCameraRef = MutableRefObject<ContactCameraState>;

export type ContactCameraApi = {
  desired: ContactCameraRef;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function useContactCamera(): ContactCameraApi {
  const desired = useRef<ContactCameraState>({ panX: 0, panZ: 0, zoom: 1 });

  const zoomBy = useCallback((factor: number) => {
    const next = desired.current;
    next.zoom = clamp(next.zoom * factor, CONTACT_MIN_ZOOM, CONTACT_MAX_ZOOM);
  }, []);

  const zoomIn = useCallback(() => zoomBy(ZOOM_STEP), [zoomBy]);
  const zoomOut = useCallback(() => zoomBy(1 / ZOOM_STEP), [zoomBy]);

  const resetView = useCallback(() => {
    const next = desired.current;
    next.panX = 0;
    next.panZ = 0;
    next.zoom = 1;
  }, []);

  return { desired, zoomIn, zoomOut, resetView };
}
