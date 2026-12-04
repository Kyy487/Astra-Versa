import { useCallback, useRef } from "react";
import type { MutableRefObject } from "react";

export const LAB_MIN_ZOOM = 0.55;
export const LAB_MAX_ZOOM = 2.4;
export const LAB_PAN_LIMIT = 6;
const ZOOM_STEP = 1.16;

export type LabCameraState = {
  panX: number;
  panZ: number;
  zoom: number;
};

export type LabCameraRef = MutableRefObject<LabCameraState>;

export type LabCameraApi = {
  desired: LabCameraRef;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function useLabCamera(): LabCameraApi {
  const desired = useRef<LabCameraState>({ panX: 0, panZ: 0, zoom: 1 });

  const zoomBy = useCallback((factor: number) => {
    const next = desired.current;
    next.zoom = clamp(next.zoom * factor, LAB_MIN_ZOOM, LAB_MAX_ZOOM);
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
