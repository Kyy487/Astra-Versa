import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { MutableRefObject } from "react";
import type { LandingCameraRef, LandingCameraState } from "../../../../hooks/useLandingCamera";
import { cameraInteraction, isCameraZooming } from "./interactionState";

type CameraRigProps = {
  desired: LandingCameraRef;
  target: MutableRefObject<readonly [number, number]>;
  reducedMotion: boolean;
};

export function CameraRig({ desired, target, reducedMotion }: CameraRigProps) {
  const camera = useThree((state) => state.camera as THREE.OrthographicCamera);
  const current = useRef<LandingCameraState>({ ...desired.current });

  useFrame((_, delta) => {
    const next = current.current;
    const d = desired.current;
    const [tx, tz] = target.current;
    const panFactor = reducedMotion ? 1 : cameraInteraction.dragging ? 1 : Math.min(1, delta * 5.5);
    const zoomFactor = reducedMotion ? 1 : Math.min(1, delta * (isCameraZooming() ? 15 : 5.5));

    next.yaw = THREE.MathUtils.lerp(next.yaw, d.yaw, panFactor);
    next.pitch = THREE.MathUtils.lerp(next.pitch, d.pitch, panFactor);
    next.zoom = THREE.MathUtils.lerp(next.zoom, d.zoom, zoomFactor);
    next.targetX = THREE.MathUtils.lerp(next.targetX, tx + d.panX, panFactor);
    next.targetZ = THREE.MathUtils.lerp(next.targetZ, tz + d.panZ, panFactor);

    const distance = 36;
    const horizontal = Math.cos(next.pitch) * distance;
    camera.position.set(
      next.targetX + Math.sin(next.yaw) * horizontal,
      Math.sin(next.pitch) * distance,
      next.targetZ + Math.cos(next.yaw) * horizontal,
    );
    camera.lookAt(next.targetX, 0, next.targetZ);
    camera.zoom = next.zoom;
    camera.updateProjectionMatrix();
  });

  return null;
}
