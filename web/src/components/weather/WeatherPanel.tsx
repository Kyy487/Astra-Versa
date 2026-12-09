import { assessWeatherRisk, type WeatherForecast } from "../../lib/bmkg";
import type { WeatherState } from "../../hooks/useWeather";
import { Icon } from "../ui/Icon";
import { Badge, StateView, type Tone } from "../ui/primitives";

function riskTone(level: "ok" | "warn" | "danger"): Tone {
  return level === "ok" ? "online" : level === "warn" ? "warning" : "danger";
}

export function WeatherPanel({
  forecast,
  state,
  error,
  onReload,
  compact = false,
}: {
  forecast: WeatherForecast | null;
  state: WeatherState;
  error: string | null;
  onReload: () => void;
  compact?: boolean;
}) {
  const current = forecast?.current ?? null;
  const risk = assessWeatherRisk(current);

  if (state === "idle") {
    return <StateView kind="empty" title="Menunggu posisi drone" detail="Cuaca BMKG membutuhkan koordinat GPS yang valid." />;
  }

  if (state === "loading") {
    return <StateView kind="loading" title="Memuat cuaca BMKG" detail="Mengambil prakiraan untuk lokasi drone." />;
  }

  if (state === "error" || !current) {
    return (
      <StateView
        kind="error"
        title="Cuaca tidak tersedia"
        detail={error ?? "Prakiraan BMKG belum tersedia."}
        action={<button className="dcc-button ghost" onClick={onReload}><Icon name="refresh" size={14} />Coba lagi</button>}
      />
    );
  }

  const windKmh = current.windSpeedMps === null ? null : current.windSpeedMps * 3.6;

  return (
    <div className={`dcc-weather ${compact ? "compact" : ""}`}>
      <div className="dcc-weather-main">
        <div>
          <span className="dcc-kicker">Prakiraan BMKG</span>
          <h3>{forecast?.location ?? "Lokasi drone"}</h3>
          <p>{current.description ?? "Cuaca tidak tersedia"}</p>
        </div>
        <div className="dcc-weather-temp">
          <strong>{current.temperatureC === null ? "--" : Math.round(current.temperatureC)}</strong>
          <span>°C</span>
        </div>
      </div>

      <div className="dcc-weather-metrics">
        <span><Icon name="wind" size={14} />{windKmh === null ? "--" : windKmh.toFixed(1)} km/j</span>
        <span><Icon name="rain" size={14} />{current.rainMm === null ? "--" : current.rainMm.toFixed(1)} mm</span>
        {!compact && <span><Icon name="humidity" size={14} />{current.humidity === null ? "--" : Math.round(current.humidity)}%</span>}
        {!compact && <span><Icon name="vis" size={14} />{current.visibility ?? "--"}</span>}
      </div>

      <div className="dcc-weather-footer">
        {risk ? <Badge tone={riskTone(risk.level)}>{risk.label}</Badge> : <Badge tone="unknown">Data tidak lengkap</Badge>}
        <span>Sumber: BMKG</span>
        <small>Data: {current.localTime ?? "--"}</small>
      </div>

      {!compact && risk && <p className={`dcc-weather-risk ${risk.level}`}>{risk.reason}</p>}

      {!compact && forecast && forecast.upcoming.length > 0 && (
        <div className="dcc-weather-upcoming">
          {forecast.upcoming.slice(0, 5).map((slot) => (
            <div key={`${slot.datetime}-${slot.localTime}`}>
              <span>{slot.localTime?.slice(11, 16) ?? "--:--"}</span>
              <strong>{slot.temperatureC === null ? "--" : Math.round(slot.temperatureC)}°</strong>
              <small>{slot.description ?? "-"}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
