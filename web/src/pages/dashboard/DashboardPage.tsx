import { useEffect, useState } from "react";
import { LiveMapPlaceholder } from "./components/LiveMapPlaceholder";
import { StatusPanel } from "./components/StatusPanel";
import "./styles/dashboard.css";

const NAV_ITEMS = ["Overview", "Misi", "Perangkat", "Analitik", "Lingkungan", "Sistem"] as const;

const TELEMETRY = {
  altitudeM: 12.4,
  speedMS: 4.2,
  headingDeg: 135,
  gpsFix: "3D fix",
  satellites: 14,
  motors: [51, 52, 53, 54],
};

function formatTime(date: Date) {
  return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

export function DashboardPage({ onExit }: { onExit: () => void }) {
  const [activeNav, setActiveNav] = useState<(typeof NAV_ITEMS)[number]>("Overview");
  const [armed, setArmed] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Astra Versa | Dashboard";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const statusLabel = armed ? "Siaga" : "Disarmed";

  return (
    <div className="dashboard">
      <div className="dp-shell">
        <header className="dp-topbar">
          <div className="dp-brand">
            <div className="dp-brand-mark" aria-hidden="true">AV</div>
            <span className="dp-brand-name">Astra Versa</span>
          </div>

          <nav className="dp-nav" aria-label="Navigasi dashboard">
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                type="button"
                className={`dp-nav-item${activeNav === item ? " is-active" : ""}`}
                aria-current={activeNav === item ? "page" : undefined}
                onClick={() => setActiveNav(item)}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="dp-topbar-right">
            <span className="dp-time" aria-label={`Waktu ${formatTime(now)}`}>{formatTime(now)}</span>
            <span className="dp-status-pill">
              <span className={`dp-dot ${armed ? "is-warn" : "is-ok"}`} aria-hidden="true" />
              {armed ? "Aktif" : "Standby"}
            </span>
            <span className="dp-badge-disarmed">
              <span className={`dp-dot ${armed ? "is-warn" : "is-error"}`} aria-hidden="true" />
              {statusLabel}
            </span>
            <button
              type="button"
              className={`dp-emergency${armed ? " is-armed" : ""}`}
              onClick={() => setArmed((value) => !value)}
            >
              {armed ? "Matikan siaga" : "Stop darurat"}
            </button>
            <button type="button" className="dp-icon-btn" aria-label="Kembali ke landing" title="Kembali ke landing" onClick={onExit}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="dp-avatar" aria-label="Profil" title="Profil">AV</div>
          </div>
        </header>

        <main className="dp-main">
          <div className="dp-left">
            <section className="dp-card dp-drone-card" aria-labelledby="dp-mode-title">
              <div className="dp-drone-top">
                <div>
                  <p className="dp-mode-kicker">{activeNav}</p>
                  <h1 className="dp-mode-title" id="dp-mode-title">AUTO</h1>
                  <div className="dp-mode-badge">
                    <span className={`dp-dot ${armed ? "is-warn" : "is-error"}`} aria-hidden="true" />
                    <strong>{statusLabel}</strong>
                    <span>GPS 3D fix</span>
                  </div>
                </div>
              </div>

              <div className="dp-drone-visual">
                <div className="dp-drone-stage">
                  <img className="dp-drone-image" src="/assets/operator-drone.png" alt="Drone Astra Versa" />
                </div>

                <div className="dp-drone-telemetry">
                  <div className="dp-tele-grid dp-tele-grid--top">
                    <div className="dp-tele-item">
                      <span className="dp-tele-label">Ketinggian</span>
                      <span className="dp-tele-value">{TELEMETRY.altitudeM.toFixed(1)} <small>m</small></span>
                    </div>
                    <div className="dp-tele-item">
                      <span className="dp-tele-label">Kecepatan</span>
                      <span className="dp-tele-value">{TELEMETRY.speedMS.toFixed(1)} <small>m/s</small></span>
                    </div>
                    <div className="dp-tele-item">
                      <span className="dp-tele-label">Arah</span>
                      <span className="dp-tele-value">{TELEMETRY.headingDeg}<small>°</small></span>
                    </div>
                    <div className="dp-tele-item">
                      <span className="dp-tele-label">GPS</span>
                      <span className="dp-tele-value">{TELEMETRY.gpsFix}</span>
                      <span className="dp-tele-meta">{TELEMETRY.satellites} satelit</span>
                    </div>
                  </div>
                  <div className="dp-tele-grid dp-tele-grid--motors">
                    <div className="dp-tele-label dp-tele-label--block">Output Motor</div>
                    {TELEMETRY.motors.map((value, index) => (
                      <div className="dp-motor-row" key={index}>
                        <span className="dp-motor-name">M{index + 1}</span>
                        <div className="dp-motor-track" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={`Motor ${index + 1}`}>
                          <div className="dp-motor-fill" style={{ width: `${value}%` }} />
                        </div>
                        <span className="dp-motor-val">{value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="dp-right">
            <LiveMapPlaceholder />
            <StatusPanel />
          </div>
        </main>
      </div>
    </div>
  );
}
