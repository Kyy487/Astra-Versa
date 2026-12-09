import { useEffect, useRef, useState } from "react";
import { videoStreamUrl } from "../../lib/backend";
import { useBackend } from "../../state/BackendContext";
import { Icon } from "../../components/ui/Icon";
import { Badge, InlineNotice, Panel, StateView, type Tone } from "../../components/ui/primitives";

type CameraState = "idle" | "connecting" | "live" | "error";

function cameraTone(state: CameraState): Tone {
  if (state === "live") return "online";
  if (state === "connecting") return "warning";
  if (state === "error") return "danger";
  return "unknown";
}

export function CameraPage() {
  const { online } = useBackend();
  const [active, setActive] = useState(true);
  const [state, setState] = useState<CameraState>("connecting");
  const [streamKey, setStreamKey] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) {
      setState("idle");
      return;
    }
    setState("connecting");
    const timer = window.setTimeout(() => {
      setState((current) => (current === "connecting" ? "live" : current));
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [active, streamKey]);

  const openStream = () => {
    setStreamKey((value) => value + 1);
    setActive(true);
  };

  const closeStream = () => {
    setActive(false);
    setState("idle");
  };

  const reloadStream = () => {
    setStreamKey((value) => value + 1);
  };

  const enterFullscreen = () => {
    if (stageRef.current?.requestFullscreen) {
      void stageRef.current.requestFullscreen();
    }
  };

  return (
    <div className="dcc-page">
      <div className="dcc-page-head">
        <div>
          <span className="dcc-kicker">CAMERA FEED</span>
          <h1>Kamera</h1>
          <p>Satu sumber MJPEG dari backend. Stream hanya aktif di halaman ini.</p>
        </div>
        <div className="dcc-page-actions">
          <Badge tone={online ? "online" : "danger"}>{online ? "BACKEND ONLINE" : "BACKEND OFFLINE"}</Badge>
          <Badge tone={cameraTone(state)}>{state.toUpperCase()}</Badge>
        </div>
      </div>

      <div className="dcc-camera-layout">
        <Panel
          title="Live video"
          kicker="GET /video"
          icon="camera"
          className="dcc-camera-panel"
          action={
            <div className="dcc-camera-actions">
              <button className="dcc-button ghost" onClick={reloadStream} disabled={!active}><Icon name="refresh" size={14} />Reload</button>
              <button className="dcc-button ghost" onClick={enterFullscreen} disabled={!active || state !== "live"}><Icon name="expand" size={14} />Fullscreen</button>
              {active ? (
                <button className="dcc-button ghost" onClick={closeStream}><Icon name="close" size={14} />Tutup</button>
              ) : (
                <button className="dcc-button" onClick={openStream}><Icon name="play" size={14} />Buka stream</button>
              )}
            </div>
          }
        >
          <div className={`dcc-camera-stage ${state}`} ref={stageRef}>
            {active ? (
              <img
                key={streamKey}
                src={`${videoStreamUrl}?t=${streamKey}`}
                alt="Live camera drone"
                onLoad={() => setState("live")}
                onError={() => setState("error")}
              />
            ) : (
              <StateView
                kind="empty"
                title="Stream ditutup"
                detail="Buka stream untuk menampilkan kamera. Hanya satu stream dapat aktif."
                action={<button className="dcc-button" onClick={openStream}><Icon name="play" size={14} />Buka stream</button>}
              />
            )}

            {active && state === "connecting" && (
              <div className="dcc-camera-overlay">
                <span className="dcc-spinner" />
                <strong>Menghubungkan stream kamera…</strong>
              </div>
            )}

            {active && state === "error" && (
              <div className="dcc-camera-overlay error">
                <Icon name="alert" size={22} />
                <strong>STREAM ERROR</strong>
                <p>Kamera tidak tersedia atau stream gagal. Backend mengembalikan 503 jika kamera tidak ada.</p>
                <button className="dcc-button" onClick={reloadStream}><Icon name="refresh" size={14} />Coba lagi</button>
              </div>
            )}

            {active && state === "live" && (
              <div className="dcc-camera-live"><i />LIVE</div>
            )}
          </div>
        </Panel>

        <div className="dcc-camera-side">
          <Panel title="Status stream" kicker="Tanpa metadata" icon="signal">
            <div className="dcc-camera-status-list">
              <div><span>Status</span><Badge tone={cameraTone(state)}>{state.toUpperCase()}</Badge></div>
              <div><span>Sumber</span><code>GET /video</code></div>
              <div><span>Format</span><strong>MJPEG</strong></div>
              <div><span>Jumlah stream</span><strong>{active ? "1 aktif" : "0 aktif"}</strong></div>
            </div>
            <InlineNotice tone="info">
              Backend tidak menyediakan FPS, resolusi, bitrate, exposure, atau timestamp frame. Nilai tersebut tidak ditampilkan.
            </InlineNotice>
          </Panel>

          <Panel title="Catatan operasi" kicker="Kamera" icon="camera">
            <ul className="dcc-note-list">
              <li>Stream dilepas saat berpindah halaman.</li>
              <li>Jangan membuka stream kedua di tab lain jika kamera hanya mendukung satu klien.</li>
              <li>Jika gambar berhenti, gunakan Reload sebelum memutuskan kamera mati.</li>
              <li>Fullscreen memakai browser Fullscreen API; tekan Esc untuk keluar.</li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
