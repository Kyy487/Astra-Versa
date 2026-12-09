import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useBackend } from "../state/BackendContext";
import { stopThruster } from "../lib/backend";
import { errorMessage } from "../lib/format";
import { Badge, type Tone } from "../components/ui/primitives";
import { useToast } from "../components/ui/Toast";
import { Icon, type IconName } from "../components/ui/Icon";

const NAV_ITEMS: Array<{ to: string; label: string; icon: IconName; end?: boolean }> = [
  { to: "/", label: "Telemetri", icon: "telemetry", end: true },
  { to: "/operasi", label: "Operasi", icon: "operations" },
  { to: "/peta", label: "Peta", icon: "map" },
  { to: "/kamera", label: "Kamera", icon: "camera" },
  { to: "/sistem", label: "Sistem", icon: "system" },
];

function UtcClock() {
  const [clock, setClock] = useState("--:--:--");
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setClock(`${now.toISOString().slice(11, 19)} UTC`);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="dcc-clock"><Icon name="clock" size={13} />{clock}</span>;
}

function dataAgeLabel(dataAge: number | null): string {
  if (dataAge === null) return "—";
  if (dataAge < 1000) return "<1 dtk";
  if (dataAge < 60000) return `${Math.floor(dataAge / 1000)} dtk`;
  return `${Math.floor(dataAge / 60000)} mnt`;
}

export function AppShell() {
  const { status, mqtt, online, dataAge, stale, wsState, reconnectAttempt, error } = useBackend();
  const [stopping, setStopping] = useState(false);
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const connected = Boolean(status?.connected);
  const alerts = status?.messages?.filter((message) => message.severity <= 4).length ?? 0;
  const mqttTone: Tone = mqtt ? (!mqtt.enabled ? "warning" : mqtt.connected ? "online" : "danger") : "unknown";
  const mqttLabel = mqtt ? (!mqtt.enabled ? "MQTT DISABLED" : mqtt.connected ? "MQTT ONLINE" : "MQTT OFFLINE") : "MQTT UNKNOWN";
  const wsTone: Tone = wsState === "open" ? "online" : wsState === "polling" ? "warning" : "danger";
  const wsLabel = wsState === "open" ? "WS OPEN" : wsState === "polling" ? "WS POLLING" : wsState === "connecting" ? "WS CONNECTING" : "WS CLOSED";

  const handleStop = async () => {
    if (stopping) return;
    setStopping(true);
    try {
      const result = await stopThruster();
      pushToast(result.stopped ? "Perintah stop thruster terkirim" : "Backend tidak mengonfirmasi stop thruster", result.stopped ? "success" : "error");
    } catch (err) {
      pushToast(errorMessage(err), "error");
    } finally {
      setStopping(false);
    }
  };

  return (
    <div className="dcc-app">
      <header className="dcc-header">
        <div className="dcc-brand">
          <span className="dcc-brand-mark"><Icon name="seed" size={19} /></span>
          <div>
            <strong>Drone Command</strong>
            <span>Seed Operations</span>
          </div>
        </div>

        <nav className="dcc-nav" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <Icon name={item.icon} size={15} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="dcc-header-right">
          <div className="dcc-status-row">
            <Badge tone={online ? "online" : "danger"}>{online ? "BACKEND ONLINE" : "BACKEND OFFLINE"}</Badge>
            <Badge tone={wsTone}>{wsLabel}</Badge>
            <Badge tone={mqttTone}>{mqttLabel}</Badge>
            <Badge tone={connected ? "online" : status ? "warning" : "unknown"}>{connected ? "MAVLINK ONLINE" : status ? "MAVLINK STANDBY" : "MAVLINK UNKNOWN"}</Badge>
            <Badge tone={stale ? "danger" : online ? "online" : "warning"}>DATA {dataAgeLabel(dataAge)}</Badge>
          </div>
          <div className="dcc-header-actions">
            <UtcClock />
            <button className="dcc-icon-button" onClick={() => navigate("/sistem?tab=pesan")} aria-label="Lihat pesan peringatan">
              <Icon name="alert" size={16} />
              {alerts > 0 && <span className="dcc-alert-count">{alerts > 99 ? "99+" : alerts}</span>}
            </button>
            <button className="dcc-stop-button" onClick={handleStop} disabled={stopping}>
              <Icon name="stop" size={15} />
              {stopping ? "MENGIRIM..." : "STOP THRUSTER"}
            </button>
            <span className="dcc-operator" title="Operator">OP</span>
          </div>
        </div>
      </header>

      {(!online || stale) && (
        <div className={`dcc-banner ${online ? "warning" : "danger"}`}>
          <Icon name={online ? "warning" : "alert"} size={15} />
          <span>
            {online
              ? `Data terakhir berumur ${dataAgeLabel(dataAge)}. Tampilan mungkin tidak mencerminkan kondisi saat ini.`
              : `Backend tidak terhubung.${error ? ` ${error}` : ""}`}
          </span>
          {wsState !== "open" && reconnectAttempt > 0 && <small>Percobaan reconnect: {reconnectAttempt}</small>}
        </div>
      )}

      <main className="dcc-main">
        <Outlet />
      </main>
    </div>
  );
}
