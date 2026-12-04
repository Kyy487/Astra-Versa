import { useCallback } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  LANDING_MAX_ZOOM,
  LANDING_MIN_ZOOM,
  LANDING_PAN_LIMIT,
  type LandingCameraRef,
} from "../../../../hooks/useLandingCamera";
import { useCameraGestures } from "./useCameraGestures";

type LandingCameraInteractionsProps = {
  desired: LandingCameraRef;
  enabled: boolean;
};

const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const ndcVec = new THREE.Vector2();

function groundPoint(camera: THREE.Camera, x: number, y: number, out: THREE.Vector3) {
  ndcVec.set(x, y);
  raycaster.setFromCamera(ndcVec, camera);
  groundPlane.constant = 0;
  return raycaster.ray.intersectPlane(groundPlane, out);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function LandingCameraInteractions({ desired, enabled }: LandingCameraInteractionsProps) {
  const camera = useThree((state) => state.camera as THREE.OrthographicCamera);
  const gl = useThree((state) => state.gl);

  const onPan = useCallback(
    (dx: number, dy: number, ndcX: number, ndcY: number) => {
      const rect = gl.domElement.getBoundingClientRect();
      const d = desired.current;
      const nowPoint = new THREE.Vector3();
      const prevPoint = new THREE.Vector3();
      const prevX = ndcX - (dx / Math.max(1, rect.width)) * 2;
      const prevY = ndcY + (dy / Math.max(1, rect.height)) * 2;

      let moveX: number;
      let moveZ: number;

      if (groundPoint(camera, ndcX, ndcY, nowPoint) && groundPoint(camera, prevX, prevY, prevPoint)) {
        moveX = prevPoint.x - nowPoint.x;
        moveZ = prevPoint.z - nowPoint.z;
      } else {
        const worldPerPixel =
          ((camera.right - camera.left) / Math.max(1, camera.zoom)) / Math.max(1, rect.width);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
        right.y = 0;
        right.normalize();
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        moveX = (-right.x * dx + forward.x * dy) * worldPerPixel;
        moveZ = (-right.z * dx + forward.z * dy) * worldPerPixel;
      }

      d.panX = clamp(d.panX + moveX, -LANDING_PAN_LIMIT, LANDING_PAN_LIMIT);
      d.panZ = clamp(d.panZ + moveZ, -LANDING_PAN_LIMIT, LANDING_PAN_LIMIT);
    },
    [camera, desired, gl],
  );

  const onZoom = useCallback(
    (factor: number, ndcX: number, ndcY: number) => {
      const d = desired.current;
      const oldZoom = d.zoom;
      const newZoom = clamp(oldZoom * factor, LANDING_MIN_ZOOM, LANDING_MAX_ZOOM);
      if (Math.abs(newZoom - oldZoom) < 0.0001) return;
      const actualFactor = newZoom / oldZoom;

      const cursorPoint = new THREE.Vector3();
      const centerPoint = new THREE.Vector3();
      if (groundPoint(camera, ndcX, ndcY, cursorPoint) && groundPoint(camera, 0, 0, centerPoint)) {
        const keep = 1 - 1 / actualFactor;
        d.panX = clamp(d.panX + (cursorPoint.x - centerPoint.x) * keep, -LANDING_PAN_LIMIT, LANDING_PAN_LIMIT);
        d.panZ = clamp(d.panZ + (cursorPoint.z - centerPoint.z) * keep, -LANDING_PAN_LIMIT, LANDING_PAN_LIMIT);
      }

      d.zoom = newZoom;
    },
    [camera, desired],
  );

  useCameraGestures({ enabled, onPan, onZoom });

  return null;
}
