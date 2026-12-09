import { useState } from "react";

type IconName =
  | "alert"
  | "battery"
  | "camera"
  | "chevron"
  | "close"
  | "compass"
  | "crosshair"
  | "drop"
  | "home"
  | "link"
  | "location"
  | "motor"
  | "route"
  | "satellite"
  | "seed"
  | "settings"
  | "signal"
  | "stop"
  | "wind";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    alert: <><path d="M12 3 2.8 20h18.4L12 3Z" /><path d="M12 9v4M12 17h.01" /></>,
    battery: <><rect x="3" y="7" width="16" height="10" rx="2" /><path d="M21 10v4M7 10v4" /></>,
    camera: <><rect x="3" y="6" width="18" height="13" rx="2" /><circle cx="12" cy="12.5" r="3.5" /><path d="m8 6 1-2h6l1 2" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15 9-2 6-4-4 6-2Z" /></>,
    crosshair: <><circle cx="12" cy="12" r="5" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></>,
    drop: <path d="M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12Z" />,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2" /><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2" /></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    motor: <><circle cx="12" cy="12" r="4" /><path d="M12 2v6M12 16v6M2 12h6M16 12h6" /></>,
    route: <><circle cx="5" cy="6" r="2" /><circle cx="19" cy="18" r="2" /><path d="M7 6h5a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8" /></>,
    satellite: <><path d="m7 17-4 4M14 10l7-7M16 2l6 6M2 16l6 6M9 8l7 7-4 4-7-7 4-4Z" /><path d="M12 12 9 9" /></>,
    seed: <><path d="M19 4C11 4 5 9 5 16c7 0 12-5 14-12Z" /><path d="M5 20c2-6 6-9 11-12" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19 13.5v-3l-2-.7-.7-1.7.9-1.9-2.1-2.1-1.9.9-1.7-.7L10.5 2h-3l-.7 2-1.7.7-1.9-.9-2.1 2.1.9 1.9-.7 1.7-2 .7v3l2 .7.7 1.7-.9 1.9 2.1 2.1 1.9-.9 1.7.7.7 2h3l.7-2 1.7-.7 1.9.9 2.1-2.1-.9-1.9.7-1.7 2-.4Z" transform="translate(2) scale(.83)" /></>,
    signal: <><path d="M4 18h2M9 14h2v4H9zM14 10h2v8h-2zM19 6h2v12h-2z" /></>,
    stop: <rect x="6" y="6" width="12" height="12" rx="1" />,
    wind: <><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a2 2 0 1 1-2 2M3 16h8" /></>,
  };

  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Status({ tone = "unknown", children }: { tone?: "online" | "warning" | "danger" | "unknown"; children: React.ReactNode }) {
  return <span className={`status ${tone}`}><i />{children}</span>;
}

function Value({ label, unit }: { label: string; unit?: string }) {
  return <div className="value"><span>{label}</span><strong>-- {unit && <small>{unit}</small>}</strong></div>;
}

export default function App() {
  const [activeNav, setActiveNav] = useState("Overview");
  const [modal, setModal] = useState<null | "drop" | "emergency">(null);
  const [toast, setToast] = useState("");

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  };

  const navigate = (item: string) => {
    setActiveNav(item);
    if (item !== "Overview") notify(`${item} disiapkan sebagai halaman terpisah`);
  };

  return (
    <div className="command-app">
      <header className="command-header">
        <button className="logo" aria-label="Drone Command Center"><span><Icon name="seed" size={18} /></span></button>
        <nav className="main-nav">
          {["Overview", "Misi", "Drone", "Peta", "Analitik"].map((item) => (
            <button key={item} className={activeNav === item ? "active" : ""} onClick={() => navigate(item)}>{item}</button>
          ))}
        </nav>
        <div className="header-statuses">
          <button className="selector"><Status>DRONE BELUM DIPILIH</Status><Icon name="chevron" size={13} /></button>
          <button className="selector"><Status tone="warning">MQTT UNKNOWN</Status><Icon name="chevron" size={13} /></button>
          <button className="selector"><Status tone="danger">MAVLINK OFFLINE</Status><Icon name="chevron" size={13} /></button>
        </div>
        <button className="header-icon" onClick={() => notify("Belum ada data peringatan")} aria-label="Peringatan"><Icon name="alert" size={16} /></button>
        <button className="header-icon" aria-label="Pengaturan"><Icon name="settings" size={16} /></button>
        <button className="operator">OP</button>
      </header>

      <main className="command-main">
        <section className="hero">
          <div className="hero-grid" />
          <div className="hero-title">
            <span>GROUND CONTROL / SEED OPERATIONS</span>
            <h1>Drone Seed<br />System Control</h1>
            <p>Pemantauan pesawat, payload, dan sistem penaburan dalam satu pusat kendali.</p>
          </div>

          <img className="hero-drone" src="/assets/operator-drone.png" alt="Drone operasional penebar benih" />

          <article className="module-card vision-module">
            <div className="module-heading"><span><Icon name="camera" size={17} /></span><div><strong>Vision Module</strong><small>ESP32-CAM</small></div><Icon name="chevron" size={14} /></div>
            <div className="module-preview camera-preview"><Icon name="camera" size={24} /><span>Stream belum tersedia</span></div>
            <dl><div><dt>Status</dt><dd>UNKNOWN</dd></div><div><dt>Frame rate</dt><dd>-- FPS</dd></div><div><dt>Last frame</dt><dd>--</dd></div></dl>
          </article>

          <article className="module-card power-module">
            <div className="module-heading"><span><Icon name="battery" size={17} /></span><div><strong>PowerCell</strong><small>Flight power module</small></div><Icon name="chevron" size={14} /></div>
            <div className="battery-visual"><Icon name="battery" size={28} /><span>--%</span></div>
            <dl><div><dt>Kapasitas</dt><dd>-- mAh</dd></div><div><dt>Tegangan</dt><dd>-- V</dd></div><div><dt>Arus</dt><dd>-- A</dd></div><div><dt>Suhu</dt><dd>-- °C</dd></div></dl>
          </article>

          <div className="connector left-connector"><i /><b /></div>
          <div className="connector right-connector"><i /><b /></div>

          <div className="hero-tools left-tools">
            <button aria-label="Kurangi tampilan">−</button>
            <button aria-label="Pusatkan objek"><Icon name="crosshair" size={15} /></button>
            <button aria-label="Tambah tampilan">+</button>
          </div>
          <div className="hero-tools right-tools">
            <button aria-label="Drone"><Icon name="crosshair" size={15} /></button>
            <button aria-label="Koneksi"><Icon name="signal" size={15} /></button>
            <button aria-label="Lokasi"><Icon name="location" size={15} /></button>
          </div>
        </section>

        <section className="cockpit">
          <article className="cockpit-panel payload-panel">
            <div className="panel-head"><div><span>PAYLOAD CONTROL</span><h2>Benih & Dropper</h2></div><Status>UNKNOWN</Status></div>
            <div className="payload-vessel">
              <div className="seed-ring"><span><Icon name="seed" size={24} /></span></div>
              <div><span>BENIH TERSISA</span><strong>-- <small>butir</small></strong><p>Menunggu data payload</p></div>
            </div>
            <div className="payload-stats"><Value label="DIMUAT" /><Value label="DIJATUHKAN" /><Value label="SISA" /></div>
            <div className="payload-progress"><i /></div>
          </article>

          <article className="cockpit-panel system-panel">
            <div className="system-head">
              <div><span>UAV SYSTEM CONTROL</span><h2>Flight & Drop Operations</h2></div>
              <div className="system-battery"><span>BATERAI</span><i /><b>--%</b></div>
            </div>

            <div className="control-layout">
              <div className="quick-controls">
                <button disabled><Icon name="signal" size={16} /><span>ARM</span></button>
                <button disabled><Icon name="home" size={16} /><span>RTL</span></button>
                <button disabled><Icon name="location" size={16} /><span>LAND</span></button>
              </div>
              <div className="control-tile wide"><span>MODE NAVIGASI</span><strong>--</strong><small>Menunggu MAVLink</small></div>
              <div className="control-tile wide"><span>ORIENTASI</span><strong>--</strong><small>Pitch / Roll / Yaw</small></div>
              <div className="control-tile status-tile"><span>STATUS SISTEM</span><strong>Unknown</strong><small>PreArm belum tersedia</small></div>
              <div className="control-tile meter-tile"><span>ALTITUDE</span><strong>-- <small>m</small></strong><i /></div>

              <div className="axis-control"><span>THRUST</span><i /><b>--%</b></div>
              <div className="axis-control"><span>RESPONS</span><i /><b>--%</b></div>
              <div className="axis-control long"><span>SPEED</span><i /><b>-- m/s</b></div>
              <div className="axis-control long"><span>PAYLOAD</span><i /><b>--%</b></div>
            </div>

            <div className="action-dock">
              <button disabled><Icon name="motor" size={15} /><span>CW</span></button>
              <button disabled><Icon name="motor" size={15} /><span>CCW</span></button>
              <button className="drop-action" onClick={() => setModal("drop")}><Icon name="drop" size={16} /><span>DROP</span></button>
              <button disabled><Icon name="stop" size={15} /><span>STOP</span></button>
              <button disabled><Icon name="settings" size={15} /><span>RESET</span></button>
              <button disabled><Icon name="link" size={15} /><span>LINK</span></button>
            </div>
          </article>

          <div className="readiness-column">
            <article className="cockpit-panel readiness-panel">
              <div className="panel-head"><div><span>SYSTEM HEALTH</span><h2>Kesiapan Drone</h2></div><Icon name="signal" size={16} /></div>
              <div className="readiness-number"><strong>--</strong><span>MISSION READINESS</span></div>
              <div className="readiness-line"><i /></div>
              <div className="readiness-checks"><span>PreArm <b>UNKNOWN</b></span><span>EKF <b>UNKNOWN</b></span><span>Failsafe <b>--</b></span></div>
            </article>
            <article className="cockpit-panel link-panel">
              <div><span>NAVIGATION & LINK</span><strong>--%</strong><small>Kualitas koneksi</small></div>
              <div className="vertical-meter"><i /></div>
              <dl><div><dt>GPS</dt><dd>--</dd></div><div><dt>RSSI</dt><dd>-- dBm</dd></div><div><dt>Latency</dt><dd>-- ms</dd></div></dl>
            </article>
          </div>
        </section>

        <section className="telemetry-footer">
          <div><Icon name="satellite" size={15} /><Value label="GPS / SATELIT" /></div>
          <div><Icon name="compass" size={15} /><Value label="HEADING" unit="°" /></div>
          <div><Icon name="wind" size={15} /><Value label="ANGIN" unit="km/j" /></div>
          <div><Icon name="route" size={15} /><Value label="WAYPOINT" /></div>
          <div><Icon name="drop" size={15} /><Value label="DROP TERAKHIR" /></div>
          <button className="emergency" onClick={() => setModal("emergency")}><Icon name="stop" size={15} /> Stop darurat</button>
        </section>
      </main>

      {modal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="confirm-modal">
            <button className="modal-close" onClick={() => setModal(null)} aria-label="Tutup"><Icon name="close" /></button>
            <span className={modal === "emergency" ? "modal-icon danger" : "modal-icon"}><Icon name={modal === "emergency" ? "stop" : "drop"} size={21} /></span>
            <small>KONFIRMASI KONTROL</small>
            <h2>{modal === "emergency" ? "Aktifkan stop darurat?" : "Lakukan manual drop?"}</h2>
            <p>{modal === "emergency" ? "Perintah ini menghentikan operasi aktif dan sistem dropper. Gunakan hanya pada kondisi berbahaya." : "Sistem akan mencoba satu siklus drop. Hasil dicatat sebagai attempted sampai sensor memberikan konfirmasi."}</p>
            <div className="modal-notice"><Icon name="alert" size={15} />Perangkat offline. Perintah tidak dapat dikirim saat ini.</div>
            <label>ALASAN TINDAKAN<input placeholder="Tuliskan alasan singkat…" /></label>
            <div className="modal-actions"><button onClick={() => setModal(null)}>Batalkan</button><button className={modal === "emergency" ? "danger-confirm" : "drop-confirm"} onClick={() => { setModal(null); notify("Perintah tidak dikirim karena perangkat offline"); }}>Konfirmasi</button></div>
          </div>
        </div>
      )}
      {toast && <div className="toast"><Icon name="alert" size={15} />{toast}</div>}
    </div>
  );
}
