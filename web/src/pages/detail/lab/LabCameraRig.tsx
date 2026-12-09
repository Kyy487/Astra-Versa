import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { WorkshopMember } from "../../../data/workshopTeam";
import { cameraInteraction, isCameraZooming } from "../../landing/scene/core/interactionState";
import type { LabCameraRef } from "./useLabCamera";

export function LabCameraRig({
  selected,
  reducedMotion,
  desired,
}: {
  selected: WorkshopMember | null;
  reducedMotion: boolean;
  desired: LabCameraRef;
}) {
  const camera = useThree((state) => state.camera as THREE.PerspectiveCamera);
  const intro = useRef(0);
  const desiredPosition = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  const currentLook = useRef(new THREE.Vector3(0, 0.5, 0));
  const currentZoom = useRef(1);

  useFrame((_, delta) => {
    const d = desired.current;
    const moveFactor = reducedMotion ? 1 : cameraInteraction.dragging ? 1 : Math.min(1, delta * 2.6);
    const lookFactor = reducedMotion ? 1 : cameraInteraction.dragging ? 1 : Math.min(1, delta * 3);
    const zoomFactor = reducedMotion ? 1 : Math.min(1, delta * (isCameraZooming() ? 15 : 2.6));

    intro.current = reducedMotion ? 1 : Math.min(1, intro.current + delta / 1.8);
    const progress = THREE.MathUtils.smoothstep(intro.current, 0, 1);
    const baseX = THREE.MathUtils.lerp(7, 12, progress);
    const baseY = THREE.MathUtils.lerp(17, 11, progress);
    const baseZ = THREE.MathUtils.lerp(22, 14, progress);

    if (selected) {
      desiredPosition.current.set(selected.position[0] + 7, 8.4, selected.position[1] + 9);
      desiredLook.current.set(selected.position[0], 1, selected.position[1]);
    } else {
      desiredPosition.current.set(baseX, baseY, baseZ);
      desiredLook.current.set(0, 0.5, 0);
    }

    desiredPosition.current.x += d.panX;
    desiredPosition.current.z += d.panZ;
    desiredLook.current.x += d.panX;
    desiredLook.current.z += d.panZ;

    camera.position.lerp(desiredPosition.current, moveFactor);
    currentLook.current.lerp(desiredLook.current, lookFactor);
    camera.lookAt(currentLook.current);

    currentZoom.current += (d.zoom - currentZoom.current) * zoomFactor;
    camera.zoom = currentZoom.current;
    camera.updateProjectionMatrix();
  });

  return null;
}
