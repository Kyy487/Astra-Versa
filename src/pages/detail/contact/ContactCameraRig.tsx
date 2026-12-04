import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { cameraInteraction, isCameraZooming } from "../../landing/scene/core/interactionState";
import type { ContactCameraRef } from "./useContactCamera";

const BASE_POSITION = new THREE.Vector3(-19.5, 12, 19.5);
const BASE_LOOK = new THREE.Vector3(0.8, 0.9, -0.2);

export function ContactCameraRig({
  desired,
  reducedMotion,
}: {
  desired: ContactCameraRef;
  reducedMotion: boolean;
}) {
  const camera = useThree((state) => state.camera as THREE.PerspectiveCamera);
  const currentLook = useRef(BASE_LOOK.clone());
  const currentZoom = useRef(1);
  const targetPosition = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const d = desired.current;
    const factor = reducedMotion ? 1 : cameraInteraction.dragging ? 1 : Math.min(1, delta * 3.2);
    const zoomFactor = reducedMotion ? 1 : Math.min(1, delta * (isCameraZooming() ? 15 : 3.2));

    targetPosition.current.set(BASE_POSITION.x + d.panX, BASE_POSITION.y, BASE_POSITION.z + d.panZ);
    targetLook.current.set(BASE_LOOK.x + d.panX, BASE_LOOK.y, BASE_LOOK.z + d.panZ);

    camera.position.lerp(targetPosition.current, factor);
    currentLook.current.lerp(targetLook.current, factor);
    camera.lookAt(currentLook.current);

    currentZoom.current += (d.zoom - currentZoom.current) * zoomFactor;
    camera.zoom = currentZoom.current;
    camera.updateProjectionMatrix();
  });

  return null;
}
