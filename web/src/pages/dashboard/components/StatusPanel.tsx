type StatusItem = {
  label: string;
  value: string;
  tone: "ok" | "warn" | "error";
};

const systemItems: StatusItem[] = [
  { label: "MQTT", value: "Menunggu", tone: "warn" },
  { label: "Backend", value: "Offline", tone: "error" },
  { label: "Sesi", value: "Tidak aktif", tone: "error" },
];

function Dot({ tone }: { tone: StatusItem["tone"] }) {
  return <span className={`dp-dot ${tone === "ok" ? "is-ok" : tone === "warn" ? "is-warn" : "is-error"}`} aria-hidden="true" />;
}

export function StatusPanel() {
  return (
    <div className="dp-status-grid">
      <section className="dp-card dp-status-card" aria-labelledby="dp-battery-title">
        <div className="dp-status-head">
          <h2 className="dp-status-title" id="dp-battery-title">Baterai</h2>
        </div>
        <div className="dp-status-main">
          <span className="dp-status-value">[--]</span>
          <span className="dp-status-unit">%</span>
        </div>
        <div className="dp-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} aria-label="Level baterai">
          <div className="dp-bar-fill" style={{ width: "0%" }} />
        </div>
        <p className="dp-status-meta">Belum ada data.</p>
      </section>

      <section className="dp-card dp-status-card" aria-labelledby="dp-power-title">
        <div className="dp-status-head">
          <h2 className="dp-status-title" id="dp-power-title">Daya</h2>
        </div>
        <div className="dp-status-main">
          <span className="dp-status-value">[--]</span>
          <span className="dp-status-unit">%</span>
        </div>
        <div className="dp-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} aria-label="Beban daya">
          <div className="dp-bar-fill power" style={{ width: "0%" }} />
        </div>
        <p className="dp-status-meta">Belum ada data.</p>
      </section>

      <section className="dp-card dp-status-card" aria-labelledby="dp-system-title">
        <div className="dp-status-head">
          <h2 className="dp-status-title" id="dp-system-title">Sistem</h2>
        </div>
        <div className="dp-list">
          {systemItems.map((item) => (
            <div className="dp-list-row" key={item.label}>
              <span className="dp-list-label"><Dot tone={item.tone} />{item.label}</span>
              <span className="dp-list-value">{item.value}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="dp-card dp-status-card" aria-labelledby="dp-weather-title">
        <div className="dp-status-head">
          <h2 className="dp-status-title" id="dp-weather-title">Cuaca</h2>
        </div>
        <div className="dp-weather">
          <div className="dp-weather-main">
            <span className="dp-weather-temp">[--]°C</span>
            <span className="dp-weather-desc">Belum ada data</span>
          </div>
        </div>
      </section>
    </div>
  );
}
