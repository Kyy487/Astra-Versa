import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useBackend } from "../../state/BackendContext";
import { useMavlinkDebug } from "../../hooks/useMavlinkDebug";
import { normalizeStatus } from "../../lib/normalize";
import { fmt, formatTimestamp, severityLabel, valueText } from "../../lib/format";
import { Icon } from "../../components/ui/Icon";
import { Badge, DataTable, Field, Metric, Panel, StateView, Tabs } from "../../components/ui/primitives";
import type { Tone } from "../../components/ui/primitives";

const TABS = [
  { id: "koneksi", label: "Koneksi" },
  { id: "mavlink", label: "MAVLink" },
  { id: "health", label: "Sensor & Health" },
  { id: "link", label: "Link" },
  { id: "pesan", label: "Pesan" },
];

function boolTone(value: boolean | null | undefined): Tone {
  if (value === null || value === undefined) return "unknown";
  return value ? "online" : "danger";
}

function severityTone(severity: number): Tone {
  if (severity <= 2) return "danger";
  if (severity === 3) return "danger";
  if (severity === 4) return "warning";
  if (severity === 5) return "info";
  return "unknown";
}

export function SystemPage() {
  const { status, mqtt, online, wsState, reconnectAttempt, dataAge, refresh } = useBackend();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = TABS.some((tab) => tab.id === searchParams.get("tab")) ? searchParams.get("tab") as string : "koneksi";
  const mavlink = useMavlinkDebug(activeTab === "mavlink");
  const view = status ? normalizeStatus(status) : null;
  const raw = status;
  const [severityFilter, setSeverityFilter] = useState("all");

  const messages = (raw?.messages ?? []).filter((message) => severityFilter === "all" || (severityFilter === "alert" ? message.severity <= 4 : message.severity > 4));
  const mqttTopics = mqtt ? [
    { id: "online", topic: mqtt.topics.online, direction: "backend → browser" },
    { id: "status", topic: mqtt.topics.status, direction: "backend → browser" },
    { id: "drop_event", topic: mqtt.topics.drop_event, direction: "backend → browser" },
    { id: "response", topic: mqtt.topics.response, direction: "backend → browser" },
    ...Object.entries(mqtt.topics.commands).map(([name, topic]) => ({ id: `cmd-${name}`, topic, direction: "browser → backend" })),
  ] : [];

  return (
    <div className="dcc-page">
      <div className="dcc-page-head">
        <div>
          <span className="dcc-kicker">SYSTEM DIAGNOSTICS</span>
          <h1>Sistem</h1>
          <p>Diagnostik koneksi, MAVLink, sensor, link, dan pesan dari backend.</p>
        </div>
        <div className="dcc-page-actions">
          <Badge tone={online ? "online" : "danger"}>{online ? "BACKEND ONLINE" : "BACKEND OFFLINE"}</Badge>
          <Badge tone={wsState === "open" ? "online" : wsState === "polling" ? "warning" : "danger"}>WS {wsState.toUpperCase()}</Badge>
          <Badge tone="info">DATA {dataAge === null ? "—" : `${Math.floor(dataAge / 1000)} dtk`}</Badge>
          <button className="dcc-button ghost" onClick={() => void refresh()}><Icon name="refresh" size={14} />Refresh</button>
        </div>
      </div>

      {!raw ? (
        <Panel title="Menunggu data" kicker="Backend" icon="server">
          <StateView kind={online ? "loading" : "offline"} title={online ? "Menunggu status" : "Backend offline"} detail="Diagnostik membutuhkan data status dari backend." />
        </Panel>
      ) : (
        <Panel
          title="Diagnostik"
          kicker="Sumber endpoint"
          icon="system"
          action={<span className="dcc-mono-small">Reconnect attempts: {reconnectAttempt}</span>}
        >
          <Tabs items={TABS} active={activeTab} onChange={(id) => setSearchParams({ tab: id })} />

          <div className="dcc-tab-content">
            {activeTab === "koneksi" && (
              <div className="dcc-system-grid">
                <div className="dcc-metric-grid cols-2">
                  <Metric label="Backend" value={online ? "ONLINE" : "OFFLINE"} tone={online ? "online" : "danger"} />
                  <Metric label="WebSocket" value={wsState.toUpperCase()} />
                  <Metric label="Reconnect attempt" value={valueText(reconnectAttempt)} />
                  <Metric label="Umur data" value={dataAge === null ? "--" : String(Math.floor(dataAge / 1000))} unit="dtk" />
                  <Metric label="MQTT" value={mqtt ? (mqtt.connected ? "CONNECTED" : "DISCONNECTED") : "--"} tone={mqtt?.connected ? "online" : "warning"} />
                  <Metric label="Commands" value={mqtt ? valueText(mqtt.commands_enabled) : "--"} />
                  <Metric label="Host" value={mqtt?.host ?? "--"} />
                  <Metric label="Base topic" value={mqtt?.base_topic ?? "--"} />
                  <Metric label="Port" value={mqtt ? String(mqtt.port) : "--"} />
                  <Metric label="WebSocket port" value={mqtt ? String(mqtt.ws_port) : "--"} />
                </div>
                <h3 className="dcc-detail-heading">Topik MQTT</h3>
                <DataTable
                  rows={mqttTopics}
                  rowKey={(row) => row.id}
                  columns={[
                    { key: "topic", label: "Topik", render: (row) => <code>{row.topic}</code> },
                    { key: "direction", label: "Arah", render: (row) => row.direction },
                  ]}
                  empty="Informasi MQTT belum tersedia."
                />
              </div>
            )}

            {activeTab === "mavlink" && (
              <div className="dcc-system-grid">
                {mavlink.error && <StateView kind="error" title="MAVLink debug gagal dimuat" detail={mavlink.error} action={<button className="dcc-button ghost" onClick={() => void mavlink.refresh()}>Coba lagi</button>} />}
                {!mavlink.error && (
                  <>
                    <div className="dcc-metric-grid cols-3">
                      <Metric label="Connection" value={mavlink.debug?.connection ?? "--"} />
                      <Metric label="Connected" value={valueText(mavlink.debug?.connected)} tone={boolTone(mavlink.debug?.connected)} />
                      <Metric label="Has link" value={valueText(mavlink.debug?.has_link)} tone={boolTone(mavlink.debug?.has_link)} />
                    </div>
                    <h3 className="dcc-detail-heading">Pesan MAVLink</h3>
                    <DataTable
                      rows={mavlink.debug?.messages ?? []}
                      rowKey={(message) => message.type}
                      columns={[
                        { key: "type", label: "Tipe", render: (message) => <code>{message.type}</code> },
                        { key: "count", label: "Count", render: (message) => message.count, align: "right" },
                        { key: "age", label: "Umur", render: (message) => `${fmt(message.age_s, 1)} s`, align: "right" },
                        { key: "hz", label: "Avg Hz", render: (message) => fmt(message.avg_hz, 1), align: "right" },
                      ]}
                      empty={mavlink.loading ? "Memuat debug MAVLink..." : "Belum ada statistik pesan MAVLink."}
                    />
                  </>
                )}
              </div>
            )}

            {activeTab === "health" && (
              <div className="dcc-system-grid">
                <div className="dcc-metric-grid cols-3">
                  <Metric label="Skor turunan UI" value={view?.readiness ?? "--"} unit="/100" />
                  <Metric label="Pre-arm" value={valueText(raw.health.prearm_ok)} tone={boolTone(raw.health.prearm_ok)} />
                  <Metric label="EKF" value={valueText(raw.health.ekf_ok)} tone={boolTone(raw.health.ekf_ok)} />
                  <Metric label="EKF flags" value={valueText(raw.health.ekf_flags)} />
                  <Metric label="Sensor present" value={valueText(raw.health.sensor_present)} />
                  <Metric label="Sensor enabled" value={valueText(raw.health.sensor_enabled)} />
                  <Metric label="Sensor health" value={valueText(raw.health.sensor_health)} />
                  <Metric label="Clipping events" value={valueText(raw.health.clipping_events)} />
                  <Metric label="Comm drop rate" value={valueText(raw.health.comm_drop_rate)} />
                  <Metric label="Comm errors" value={valueText(raw.health.comm_errors)} />
                  <Metric label="Failsafe" value={raw.health.failsafe.length ? raw.health.failsafe.join(", ") : "Tidak ada"} tone={raw.health.failsafe.length ? "danger" : "online"} />
                </div>
                <h3 className="dcc-detail-heading">Vibration</h3>
                <div className="dcc-metric-grid cols-3">
                  <Metric label="Vibration X" value={fmt(raw.health.vibration_x, 2)} />
                  <Metric label="Vibration Y" value={fmt(raw.health.vibration_y, 2)} />
                  <Metric label="Vibration Z" value={fmt(raw.health.vibration_z, 2)} />
                </div>
                <p className="dcc-muted-note">Skor kesiapan adalah turunan UI dari pre-arm, EKF, dan failsafe; backend tidak mengirim skor ini.</p>
              </div>
            )}

            {activeTab === "link" && (
              <div className="dcc-system-grid">
                <div className="dcc-metric-grid cols-3">
                  <Metric label="RSSI" value={fmt(raw.link.rssi, 0)} unit="dBm" />
                  <Metric label="Remote RSSI" value={fmt(raw.link.remrssi, 0)} unit="dBm" />
                  <Metric label="Noise" value={fmt(raw.link.noise, 0)} unit="dBm" />
                  <Metric label="Remote noise" value={fmt(raw.link.remnoise, 0)} unit="dBm" />
                  <Metric label="RX errors" value={valueText(raw.link.rx_errors)} />
                  <Metric label="Fixed" value={valueText(raw.link.fixed)} />
                  <Metric label="TX buffer" value={fmt(raw.link.txbuf_percent, 0)} unit="%" />
                </div>
                <p className="dcc-muted-note">Latency tidak tersedia di schema backend, sehingga tidak ditampilkan.</p>
              </div>
            )}

            {activeTab === "pesan" && (
              <div className="dcc-system-grid">
                <div className="dcc-toolbar">
                  <Field label="Filter severity">
                    <select value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)}>
                      <option value="all">Semua pesan</option>
                      <option value="alert">Critical / Error / Warning</option>
                      <option value="info">Notice / Info / Debug</option>
                    </select>
                  </Field>
                  <span className="dcc-mono-small">{messages.length} pesan</span>
                </div>
                <DataTable
                  rows={messages}
                  rowKey={(message, index) => `${message.time}-${index}`}
                  columns={[
                    { key: "time", label: "Waktu", render: (message) => formatTimestamp(message.time) },
                    { key: "severity", label: "Severity", render: (message) => <Badge tone={severityTone(message.severity)}>{severityLabel(message.severity)}</Badge> },
                    { key: "component", label: "Component", render: (message) => valueText(message.component) },
                    { key: "text", label: "Pesan", render: (message) => message.text },
                  ]}
                  empty="Belum ada pesan untuk filter ini."
                />
              </div>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}
