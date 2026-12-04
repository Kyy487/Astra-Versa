export const cameraInteraction = {
  dragging: false,
  lastZoomAt: 0,
  suppressClickUntil: 0,
};

function now() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

export function markCameraZoom() {
  cameraInteraction.lastZoomAt = now();
}

export function isCameraZooming() {
  return now() - cameraInteraction.lastZoomAt < 140;
}

export function markCameraClickSuppressed(duration = 320) {
  cameraInteraction.suppressClickUntil = now() + duration;
}

export function shouldIgnoreSceneClick() {
  return cameraInteraction.dragging || now() < cameraInteraction.suppressClickUntil;
}
