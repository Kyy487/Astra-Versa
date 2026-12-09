import { useState } from "react";
import { useBackend } from "../../state/BackendContext";
import { useWeather } from "../../hooks/useWeather";
import { normalizeStatus } from "../../lib/normalize";
import { fmt, formatClock, formatTimestamp, gpsFixLabel, valueText } from "../../lib/format";
import { Icon } from "../../components/ui/Icon";
import {
  Badge,
  DataTable,
  DetailDrawer,
  Metric,
  Panel,
  SourceLabel,
  StateView,
  Tabs,
  type Tone,
} from "../../components/ui/primitives";
import { WeatherPanel } from "../../components/weather/WeatherPanel";

const DETAIL_TABS = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "navigasi", label: "Navigasi" },
  { id: "gps", label: "GPS" },
  { id: "power", label: "Power" },
  { id: "motor", label: "Motor" },
  { id: "health", label: "Health" },
  { id: "link", label: "Link" },
];

function DetailRows({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="dcc-detail-list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function batteryTone(percent: number | null, low: boolean | undefined): Tone {
  if (low) return "danger";
  if (percent === null) return "unknown";
  if (percent < 25) return "danger";
  if (percent < 50) return "warning";
  return "online";
}

export function TelemetryPage() {
  const { status, online, dataAge, stale, refresh } = useBackend();
  const view = status ? normalizeStatus(status) : null;
  const weatherLat = view?.lat === null || view?.lat === undefined ? null : Number(view.lat.toFixed(4));
  const weatherLon = view?.lon === null || view?.lon === undefined ? null : Number(view.lon.toFixed(4));
  const weather = useWeather(weatherLat, weatherLon);
  const [drawer, setDrawer] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState("ringkasan");

  if (!view) {
    return (
      <div className="dcc-page">
        <div className="dcc-page-head">
          <div>
            <span className="dcc-kicker">LIVE FLIGHT TELEMETRY</span>
            <h1>Telemetri</h1>
            <p>Pemantauan pesawat, payload, dan sistem dalam satu layar.</p>
          </div>
        </div>
        <Panel title="Menunggu data" kicker="Backend / WebSocket" icon="telemetry">
          <StateView
            kind={online ? "loading" : "offline"}
            title={online ? "Menunggu status drone" : "Backend belum terhubung"}
            detail={online ? "Koneksi aktif, belum ada payload status yang diterima." : "Pastikan backend dan koneksi WebSocket berjalan."}
            action={<button className="dcc-button ghost" onClick={() => void refresh()}><Icon name="refresh" size={14} />Muat ulang</button>}
          />
        </Panel>
      </div>
    );
  }

  const raw = view.raw;
  const battery = raw.battery;
  const power = raw.power;
  const nav = raw.nav;
  const mission = raw.mission;
  const health = raw.health;
  const link = raw.link;
  const seed = raw.seed;
  const servo = raw.servo;
  const waypoint = mission?.current_wp != null && mission?.total_wp != null ? `${mission.current_wp}/${mission.total_wp}` : "--";
  const lastDrop = servo?.last_drop ? formatClock(servo.last_drop.time) : "--";
  const readinessTone: Tone = view.readiness === null ? "unknown" : view.readiness >= 80 ? "online" : view.readiness >= 50 ? "warning" : "danger";
  const gpsTone: Tone = view.gpsFix === null ? "unknown" : view.gpsFix >= 3 ? "online" : view.gpsFix === 2 ? "warning" : "danger";
  const linkQuality = link.txbuf_percent;
  const weatherCurrent = weather.forecast?.current ?? null;
  const weatherWindKmh = weatherCurrent?.windSpeedMps == null ? null : weatherCurrent.windSpeedMps * 3.6;

  const openDetail = (tab: string) => {
    setDetailTab(tab);
    setDrawer("detail");
  };

  const detailContent = (() => {
    switch (detailTab) {
      case "navigasi":
        return <DetailRows rows={[
          ["Altitude relatif", `${valueText(nav.alt_rel_m)} m`],
          ["Altitude AGL", `${valueText(nav.alt_agl_m)} m`],
          ["Altitude AMSL", `${valueText(nav.alt_amsl_m)} m`],
          ["Airspeed", `${valueText(nav.airspeed_mps)} m/s`],
          ["Groundspeed", `${valueText(nav.groundspeed_mps)} m/s`],
          ["Climb", `${valueText(nav.climb_mps)} m/s`],
          ["Heading", `${valueText(nav.heading_deg)}°`],
          ["COG", `${valueText(nav.cog_deg)}°`],
          ["Throttle", `${valueText(nav.throttle_percent)}%`],
          ["Wind", `${valueText(nav.wind_speed_mps)} m/s`],
          ["Wind direction", `${valueText(nav.wind_direction_deg)}°`],
          ["Wind source", valueText(nav.wind_source)],
          ["Next waypoint", `${valueText(mission.next_wp_lat, 6)}, ${valueText(mission.next_wp_lon, 6)}`],
          ["WP distance", `${valueText(mission.wp_distance_m)} m`],
          ["Target bearing", `${valueText(mission.target_bearing_deg)}°`],
          ["Mission state", valueText(mission.state)],
        ]} />;
      case "gps":
        return <DetailRows rows={[
          ["Fix", gpsFixLabel(view.gpsFix)],
          ["Fix source", view.gpsFixSource],
          ["Satelit", valueText(view.satellites)],
          ["Satelit source", view.satellitesSource],
          ["Latitude", valueText(view.lat, 6)],
          ["Longitude", valueText(view.lon, 6)],
          ["HDOP", valueText(raw.gps.hdop)],
          ["VDOP", valueText(raw.gps.vdop)],
          ["Altitude MSL", `${valueText(raw.gps.alt_msl_m)} m`],
          ["GPS speed", `${valueText(raw.gps.speed_mps)} m/s`],
          ["COG", `${valueText(raw.gps.cog_deg)}°`],
          ["RTK status", valueText(raw.gps.rtk_status)],
        ]} />;
      case "power":
        return (
          <div className="dcc-detail-stack">
            <DetailRows rows={[
              ["Battery percent", `${valueText(view.batteryPercent)}%`],
              ["Sumber persen", view.batteryPercentSource],
              ["Kapasitas", `${valueText(battery.capacity_mah)} mAh`],
              ["Terpakai", `${valueText(battery.used_mah)} mAh`],
              ["Tersisa", `${valueText(battery.remaining_mah)} mAh`],
              ["Arus rata-rata", `${valueText(battery.avg_current)} A`],
              ["Estimasi tersisa", `${valueText(battery.estimated_minutes_left)} menit`],
              ["Low battery", valueText(battery.low)],
              ["Tegangan", `${valueText(raw.voltage)} V`],
              ["Arus", `${valueText(raw.current)} A`],
            ]} />
            <h3 className="dcc-detail-heading">Power module</h3>
            <DetailRows rows={[
              ["Source", valueText(power.source)],
              ["Battery ID", valueText(power.battery_id)],
              ["Energy consumed", `${valueText(power.energy_consumed_wh)} Wh`],
              ["Energy capacity", `${valueText(power.energy_capacity_wh)} Wh`],
              ["Temperature", `${valueText(power.temperature_c)} °C`],
              ["Load", `${valueText(power.load_percent)}%`],
              ["USB connected", valueText(power.usb_connected)],
              ["Power brick", valueText(power.power_brick_out)],
              ["Cell voltages", valueText(power.cell_voltages_v)],
            ]} />
          </div>
        );
      case "motor":
        return (
          <div className="dcc-detail-stack">
            <h3 className="dcc-detail-heading">Motor</h3>
            <DataTable
              rows={raw.motors ?? []}
              rowKey={(motor) => String(motor.id)}
              columns={[
                { key: "id", label: "Motor", render: (motor) => motor.id },
                { key: "pwm", label: "PWM", render: (motor) => valueText(motor.pwm), align: "right" },
                { key: "percent", label: "Percent", render: (motor) => `${valueText(motor.percent, 1)}%`, align: "right" },
              ]}
              empty="Belum ada data motor."
            />
            <h3 className="dcc-detail-heading">Servo channel</h3>
            <DataTable
              rows={servo.channels}
              rowKey={(channel) => String(channel.channel)}
              columns={[
                { key: "channel", label: "Channel", render: (channel) => channel.channel },
                { key: "function", label: "Fungsi", render: (channel) => valueText(channel.function) },
                { key: "pwm", label: "PWM", render: (channel) => valueText(channel.pwm), align: "right" },
                { key: "percent", label: "Percent", render: (channel) => channel.percent === null ? "--" : `${valueText(channel.percent, 1)}%`, align: "right" },
              ]}
              empty="Belum ada data servo."
            />
            <h3 className="dcc-detail-heading">Drop terakhir</h3>
            <DetailRows rows={[
              ["Waktu", servo.last_drop ? formatTimestamp(servo.last_drop.time) : "--"],
              ["Channel", valueText(servo.last_drop?.channel)],
              ["PWM", valueText(servo.last_drop?.pwm)],
              ["ACK", valueText(servo.last_drop?.ack_result)],
              ["Drop ID", valueText(servo.last_drop?.drop_id)],
            ]} />
          </div>
        );
      case "health":
        return (
          <div className="dcc-detail-stack">
            <DetailRows rows={[
              ["Pre-arm", valueText(health.prearm_ok)],
              ["EKF", valueText(health.ekf_ok)],
              ["EKF flags", valueText(health.ekf_flags)],
              ["Failsafe", health.failsafe.length ? health.failsafe.join(", ") : "Tidak ada"],
              ["Sensor present", valueText(health.sensor_present)],
              ["Sensor enabled", valueText(health.sensor_enabled)],
              ["Sensor health", valueText(health.sensor_health)],
              ["Vibration X", valueText(health.vibration_x)],
              ["Vibration Y", valueText(health.vibration_y)],
              ["Vibration Z", valueText(health.vibration_z)],
              ["Clipping events", valueText(health.clipping_events)],
              ["Comm drop rate", valueText(health.comm_drop_rate)],
              ["Comm errors", valueText(health.comm_errors)],
            ]} />
            <p className="dcc-muted-note">Skor kesiapan di layar utama adalah turunan UI, bukan field dari backend.</p>
          </div>
        );
      case "link":
        return <DetailRows rows={[
          ["RSSI", `${valueText(link.rssi)} dBm`],
          ["Remote RSSI", `${valueText(link.remrssi)} dBm`],
          ["Noise", `${valueText(link.noise)} dBm`],
          ["Remote noise", `${valueText(link.remnoise)} dBm`],
          ["RX errors", valueText(link.rx_errors)],
          ["Fixed", valueText(link.fixed)],
          ["TX buffer", link.txbuf_percent === null ? "--" : `${valueText(link.txbuf_percent)}%`],
        ]} />;
      default:
        return (
          <div className="dcc-detail-stack">
            <DetailRows rows={[
              ["Connected", valueText(raw.connected)],
              ["Mode", valueText(raw.mode)],
              ["Armed", valueText(raw.armed)],
              ["Latitude", valueText(raw.lat, 6)],
              ["Longitude", valueText(raw.lon, 6)],
              ["Heading", `${valueText(view.headingDeg)}°`],
              ["Altitude", `${valueText(view.altitudeM)} m`],
              ["Ground speed", `${valueText(view.groundSpeedMps)} m/s`],
              ["GPS", gpsFixLabel(view.gpsFix)],
              ["Satelit", valueText(view.satellites)],
              ["Benih tersisa", valueText(seed.remaining)],
              ["Drop terakhir", lastDrop],
              ["Waktu status", formatTimestamp(raw.time.utc)],
            ]} />
            <div className="dcc-source-stack">
              <SourceLabel source={view.altitudeSource} />
              <SourceLabel source={view.groundSpeedSource} />
              <SourceLabel source={view.headingSource} />
              <SourceLabel source={view.batteryPercentSource} />
            </div>
          </div>
        );
    }
  })();

  return (
    <div className="dcc-page">
      <div className="dcc-page-head">
        <div>
          <span className="dcc-kicker">LIVE FLIGHT TELEMETRY</span>
          <h1>Telemetri</h1>
          <p>Pemantauan pesawat, payload, dan sistem dalam satu layar.</p>
        </div>
        <div className="dcc-page-actions">
          <Badge tone={stale ? "danger" : online ? "online" : "warning"}>{stale ? "DATA STALE" : online ? "LIVE" : "OFFLINE"}</Badge>
          <span className="dcc-mono-small">{dataAge === null ? "Belum ada data" : `Diperbarui ${Math.max(0, Math.floor(dataAge / 1000))} dtk lalu`}</span>
          <button className="dcc-button ghost" onClick={() => void refresh()}><Icon name="refresh" size={14} />Refresh</button>
        </div>
      </div>

      <section className="dcc-hero">
        <div className="dcc-hero-copy">
          <span className="dcc-kicker">GROUND CONTROL / SEED OPERATIONS</span>
          <h2>Drone Seed<br />System Control</h2>
          <p>Pemantauan pesawat, payload, dan sistem penaburan dalam satu pusat kendali.</p>
          <div className="dcc-hero-badges">
            <Badge tone={view.connected ? "online" : "danger"}>{view.connected ? "MAVLINK ONLINE" : "MAVLINK OFFLINE"}</Badge>
            <Badge tone={view.armed ? "warning" : "online"}>{view.armed ? "ARMED" : "DISARMED"}</Badge>
            <Badge tone="info">{view.mode ?? "MODE UNKNOWN"}</Badge>
          </div>
        </div>

        <img className="dcc-hero-drone" src="/assets/operator-drone.png" alt="Drone operasional penebar benih" />

        <article className="dcc-hero-card dcc-flight-card">
          <header>
            <span className="dcc-icon-box"><Icon name="compass" size={16} /></span>
            <div><strong>Flight Module</strong><small>Live flight telemetry</small></div>
          </header>
          <div className="dcc-hero-metrics">
            <Metric label="Altitude" value={fmt(view.altitudeM, 1)} unit="m" />
            <Metric label="Ground speed" value={fmt(view.groundSpeedMps, 1)} unit="m/s" />
          </div>
          <dl>
            <div><dt>Heading</dt><dd>{fmt(view.headingDeg, 0)}°</dd></div>
            <div><dt>Climb</dt><dd>{fmt(nav.climb_mps, 1)} m/s</dd></div>
            <div><dt>Waypoint</dt><dd>{waypoint}</dd></div>
          </dl>
        </article>

        <article className="dcc-hero-card dcc-power-card">
          <header>
            <span className="dcc-icon-box"><Icon name="battery" size={16} /></span>
            <div><strong>Power Module</strong><small>Flight power</small></div>
            <Badge tone={batteryTone(view.batteryPercent, battery.low)}>{battery.low ? "LOW" : "NOMINAL"}</Badge>
          </header>
          <div className="dcc-battery-visual">
            <Icon name="battery" size={30} />
            <strong>{fmt(view.batteryPercent, 0)}<small>%</small></strong>
          </div>
          <dl>
            <div><dt>Tegangan</dt><dd>{fmt(raw.voltage, 1)} V</dd></div>
            <div><dt>Arus</dt><dd>{fmt(raw.current, 1)} A</dd></div>
            <div><dt>Suhu</dt><dd>{fmt(power.temperature_c, 1)} °C</dd></div>
            <div><dt>Estimasi</dt><dd>{fmt(battery.estimated_minutes_left, 0)} mnt</dd></div>
          </dl>
        </article>
      </section>

      <div className="dcc-grid dcc-telemetry-grid">
        <Panel
          title="Benih & Dropper"
          kicker="Payload control"
          icon="seed"
          action={<button className="dcc-link-button" onClick={() => openDetail("ringkasan")}>Detail</button>}
        >
          <div className="dcc-payload">
            <div
              className="dcc-seed-ring"
              style={{ background: `conic-gradient(var(--amber) 0 ${view.seedRemainingPercent ?? 0}%, var(--soft-2) ${view.seedRemainingPercent ?? 0}%)` }}
            >
              <span><Icon name="seed" size={24} /></span>
            </div>
            <div>
              <span className="dcc-kicker">Benih tersisa</span>
              <strong>{fmt(seed.remaining)} <small>butir</small></strong>
              <p>{seed.dropped} sudah dijatuhkan dari {seed.loaded} dimuat</p>
            </div>
          </div>
          <div className="dcc-payload-stats">
            <Metric label="Dimuat" value={fmt(seed.loaded)} />
            <Metric label="Dijatuhkan" value={fmt(seed.dropped)} />
            <Metric label="Sisa" value={fmt(seed.remaining)} />
          </div>
          <div className="dcc-progress"><i style={{ width: `${view.seedRemainingPercent ?? 0}%` }} /></div>
          <div className="dcc-mini-row">
            <span>Drop terakhir</span>
            <strong>{lastDrop}</strong>
          </div>
        </Panel>

        <Panel
          title="Flight & Navigation"
          kicker="Status pesawat"
          icon="route"
          action={<button className="dcc-link-button" onClick={() => openDetail("navigasi")}>Detail</button>}
        >
          <div className="dcc-metric-grid">
            <Metric label="Mode" value={view.mode ?? "--"} />
            <Metric label="Armed" value={view.armed ? "YA" : "TIDAK"} tone={view.armed ? "warning" : "online"} />
            <Metric label="Altitude" value={fmt(view.altitudeM, 1)} unit="m" source={view.altitudeSource} />
            <Metric label="Ground speed" value={fmt(view.groundSpeedMps, 1)} unit="m/s" source={view.groundSpeedSource} />
            <Metric label="Heading" value={fmt(view.headingDeg, 0)} unit="°" source={view.headingSource} />
            <Metric label="Climb" value={fmt(nav.climb_mps, 1)} unit="m/s" />
            <Metric label="Pitch / Roll" value={`${fmt(raw.pitch, 1)}° / ${fmt(raw.roll, 1)}°`} />
            <Metric label="Throttle" value={fmt(nav.throttle_percent, 0)} unit="%" />
          </div>
          <div className="dcc-divider" />
          <div className="dcc-metric-grid cols-4">
            <Metric label="Waypoint" value={waypoint} />
            <Metric label="Jarak WP" value={fmt(mission.wp_distance_m, 0)} unit="m" />
            <Metric label="GPS" value={gpsFixLabel(view.gpsFix)} tone={gpsTone} source={view.gpsFixSource} />
            <Metric label="Satelit" value={fmt(view.satellites)} source={view.satellitesSource} />
          </div>
        </Panel>

        <Panel
          title="Health & Link"
          kicker="Ringkasan sistem"
          icon="signal"
          action={<button className="dcc-link-button" onClick={() => openDetail("health")}>Detail</button>}
        >
          <div className="dcc-readiness">
            <div>
              <span className="dcc-kicker">Skor turunan UI</span>
              <strong>{view.readiness ?? "--"}<small>/100</small></strong>
            </div>
            <Badge tone={readinessTone}>{view.readiness === null ? "TIDAK DIKETAHUI" : view.readiness >= 80 ? "SIAP" : "PERIKSA"}</Badge>
          </div>
          <div className="dcc-health-checks">
            <div><span>Pre-arm</span><strong>{valueText(health.prearm_ok)}</strong></div>
            <div><span>EKF</span><strong>{valueText(health.ekf_ok)}</strong></div>
            <div><span>Failsafe</span><strong>{health.failsafe.length || 0}</strong></div>
          </div>
          <div className="dcc-divider" />
          <div className="dcc-metric-grid cols-2">
            <Metric label="RSSI" value={fmt(link.rssi, 0)} unit="dBm" />
            <Metric label="TX buffer" value={fmt(linkQuality, 0)} unit="%" />
            <Metric label="RX errors" value={fmt(link.rx_errors)} />
            <Metric label="Remote RSSI" value={fmt(link.remrssi, 0)} unit="dBm" />
          </div>
          <p className="dcc-muted-note">Latency tidak ditampilkan karena backend belum menyediakan field latency.</p>
        </Panel>
      </div>

      <div className="dcc-bottom-grid">
        <Panel title="Cuaca di lokasi drone" kicker="BMKG" icon="cloud" action={<button className="dcc-link-button" onClick={() => void weather.reload()}>Muat ulang</button>}>
          <WeatherPanel forecast={weather.forecast} state={weather.state} error={weather.error} onReload={() => void weather.reload()} compact />
        </Panel>

        <Panel title="Ringkasan link" kicker="Telemetry bar" icon="link">
          <div className="dcc-strip">
            <div><Icon name="satellite" size={15} /><Metric label="GPS / Satelit" value={`${gpsFixLabel(view.gpsFix)} · ${fmt(view.satellites)}`} /></div>
            <div><Icon name="compass" size={15} /><Metric label="Heading" value={fmt(view.headingDeg, 0)} unit="°" /></div>
            <div><Icon name="wind" size={15} /><Metric label="Angin BMKG" value={fmt(weatherWindKmh, 1)} unit="km/j" /></div>
            <div><Icon name="route" size={15} /><Metric label="Waypoint" value={waypoint} /></div>
            <div><Icon name="drop" size={15} /><Metric label="Drop terakhir" value={lastDrop} /></div>
          </div>
        </Panel>
      </div>

      <DetailDrawer open={drawer === "detail"} title="Detail telemetri" kicker="Data mentah backend" onClose={() => setDrawer(null)}>
        <Tabs items={DETAIL_TABS} active={detailTab} onChange={setDetailTab} />
        <div className="dcc-drawer-content">{detailContent}</div>
      </DetailDrawer>
    </div>
  );
}
