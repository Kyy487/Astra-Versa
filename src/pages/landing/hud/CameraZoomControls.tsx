import { Icon } from "./icons";

export type CameraZoomCopy = {
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  panHint: string;
};

type CameraZoomControlsProps = {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  copy: CameraZoomCopy;
  placement?: "center" | "bottom";
};

export function CameraZoomControls({
  onZoomIn,
  onZoomOut,
  onReset,
  copy,
  placement = "center",
}: CameraZoomControlsProps) {
  return (
    <div className={`lp3d-camera-zoom lp3d-camera-zoom--${placement}`} data-testid="lp3d-camera-zoom">
      <button type="button" aria-label={copy.zoomIn} title={copy.zoomIn} onClick={onZoomIn}>
        <Icon name="plus" size={20} />
      </button>
      <button type="button" aria-label={copy.zoomOut} title={copy.zoomOut} onClick={onZoomOut}>
        <Icon name="minus" size={20} />
      </button>
      <button type="button" className="lp3d-camera-zoom-reset" aria-label={copy.resetView} title={copy.resetView} onClick={onReset}>
        <Icon name="reset" size={17} />
      </button>
      <span className="lp3d-camera-zoom-hint" aria-hidden="true">{copy.panHint}</span>
    </div>
  );
}
