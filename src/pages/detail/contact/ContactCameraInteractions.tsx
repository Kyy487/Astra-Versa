import { useCallback } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCameraGestures } from "../../landing/scene/core/useCameraGestures";
import {
  CONTACT_GROUND_Y,
  CONTACT_MAX_ZOOM,
  CONTACT_MIN_ZOOM,
  CONTACT_PAN_LIMIT,
  type ContactCameraRef,
} from "./useContactCamera";

type ContactCameraInteractionsProps = {
  desired: ContactCameraRef;
  enabled: boolean;
};

const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const ndcVec = new THREE.Vector2();

function groundPoint(camera: THREE.Camera, x: number, y: number, out: THREE.Vector3) {
  ndcVec.set(x, y);
  raycaster.setFromCamera(ndcVec, camera);
  groundPlane.constant = -CONTACT_GROUND_Y;
  return raycaster.ray.intersectPlane(groundPlane, out);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function ContactCameraInteractions({ desired, enabled }: ContactCameraInteractionsProps) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);

  const onPan = useCallback(
    (dx: number, dy: number, ndcX: number, ndcY: number) => {
      const rect = gl.domElement.getBoundingClientRect();
      const d = desired.current;
      const nowPoint = new THREE.Vector3();
      const prevPoint = new THREE.Vector3();
      const prevX = ndcX - (dx / Math.max(1, rect.width)) * 2;
      const prevY = ndcY + (dy / Math.max(1, rect.height)) * 2;

      if (!groundPoint(camera, ndcX, ndcY, nowPoint) || !groundPoint(camera, prevX, prevY, prevPoint)) {
        return;
      }

      d.panX = clamp(d.panX + (prevPoint.x - nowPoint.x), -CONTACT_PAN_LIMIT, CONTACT_PAN_LIMIT);
      d.panZ = clamp(d.panZ + (prevPoint.z - nowPoint.z), -CONTACT_PAN_LIMIT, CONTACT_PAN_LIMIT);
    },
    [camera, desired, gl],
  );

  const onZoom = useCallback(
    (factor: number, ndcX: number, ndcY: number) => {
      const d = desired.current;
      const oldZoom = d.zoom;
      const newZoom = clamp(oldZoom * factor, CONTACT_MIN_ZOOM, CONTACT_MAX_ZOOM);
      if (Math.abs(newZoom - oldZoom) < 0.0001) return;
      const actualFactor = newZoom / oldZoom;

      const cursorPoint = new THREE.Vector3();
      const centerPoint = new THREE.Vector3();
      if (groundPoint(camera, ndcX, ndcY, cursorPoint) && groundPoint(camera, 0, 0, centerPoint)) {
        const keep = 1 - 1 / actualFactor;
        d.panX = clamp(d.panX + (cursorPoint.x - centerPoint.x) * keep, -CONTACT_PAN_LIMIT, CONTACT_PAN_LIMIT);
        d.panZ = clamp(d.panZ + (cursorPoint.z - centerPoint.z) * keep, -CONTACT_PAN_LIMIT, CONTACT_PAN_LIMIT);
      }

      d.zoom = newZoom;
    },
    [camera, desired],
  );

  useCameraGestures({ enabled, onPan, onZoom });

  return null;
}
