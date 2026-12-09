import { useCallback, useRef } from "react";
import type { MutableRefObject } from "react";
import { HOME_CAMERA, MISSION_CAMERA_TARGET, OVERVIEW_CAMERA_TARGET } from "../pages/landing/scene/core/landingProjection";

export const LANDING_MIN_ZOOM = 14;
export const LANDING_MAX_ZOOM = 90;
export const LANDING_PAN_LIMIT = 16;
const ZOOM_STEP = 1.18;

export type LandingCameraState = {
  yaw: number;
  pitch: number;
  zoom: number;
  targetX: number;
  targetZ: number;
  panX: number;
  panZ: number;
};

export type LandingCameraRef = MutableRefObject<LandingCameraState>;

export type LandingCameraApi = {
  desired: LandingCameraRef;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  resetPan: () => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function useLandingCamera(): LandingCameraApi {
  const desired = useRef<LandingCameraState>({
    yaw: HOME_CAMERA.yaw,
    pitch: HOME_CAMERA.pitch,
    zoom: HOME_CAMERA.zoom,
    targetX: OVERVIEW_CAMERA_TARGET[0],
    targetZ: OVERVIEW_CAMERA_TARGET[1],
    panX: 0,
    panZ: 0,
  });

  const zoomBy = useCallback((factor: number) => {
    const next = desired.current;
    next.zoom = clamp(next.zoom * factor, LANDING_MIN_ZOOM, LANDING_MAX_ZOOM);
  }, []);

  const zoomIn = useCallback(() => zoomBy(ZOOM_STEP), [zoomBy]);
  const zoomOut = useCallback(() => zoomBy(1 / ZOOM_STEP), [zoomBy]);

  const resetPan = useCallback(() => {
    const next = desired.current;
    next.panX = 0;
    next.panZ = 0;
  }, []);

  const resetView = useCallback(() => {
    const next = desired.current;
    next.yaw = HOME_CAMERA.yaw;
    next.pitch = HOME_CAMERA.pitch;
    next.zoom = HOME_CAMERA.zoom;
    next.panX = 0;
    next.panZ = 0;
  }, []);

  return { desired, zoomIn, zoomOut, resetView, resetPan };
}

export function cameraTargetForWorld(world: "overview" | "mission"): readonly [number, number] {
  return world === "mission" ? MISSION_CAMERA_TARGET : OVERVIEW_CAMERA_TARGET;
}
