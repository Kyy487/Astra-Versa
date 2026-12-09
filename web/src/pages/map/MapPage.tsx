import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useBackend } from "../../state/BackendContext";
import { useDrops } from "../../hooks/useDrops";
import { useWeather } from "../../hooks/useWeather";
import { normalizeStatus } from "../../lib/normalize";
import { distanceMeters, formatCoord, isValidCoord } from "../../lib/geo";
import { fmt, formatTimestamp, gpsFixLabel } from "../../lib/format";
import { Icon } from "../../components/ui/Icon";
import { Badge, DataTable, Metric, Panel, StateView } from "../../components/ui/primitives";
import { WeatherPanel } from "../../components/weather/WeatherPanel";

const DEFAULT_CENTER: [number, number] = [-2.5, 118];
const DRONE_ICON = L.divIcon({
  className: "dcc-map-marker-wrap",
  html: '<span class="dcc-map-drone-marker"><span></span></span>',
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});
const WAYPOINT_ICON = L.divIcon({
  className: "dcc-map-marker-wrap",
  html: '<span class="dcc-map-waypoint-marker"></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});
const DROP_ICON = L.divIcon({
  className: "dcc-map-marker-wrap",
  html: '<span class="dcc-map-drop-marker"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function MapController({
  lat,
  lon,
  focusKey,
}: {
  lat: number | null;
  lon: number | null;
  focusKey: number;
}) {
  const map = useMap();
  const centered = useRef(false);
  const lastFocus = useRef(0);

  useEffect(() => {
    if (typeof lat !== "number" || typeof lon !== "number" || !isValidCoord(lat, lon)) return;
    if (!centered.current) {
      map.setView([lat, lon], 15);
      centered.current = true;
      lastFocus.current = focusKey;
      return;
    }
    if (focusKey > 0 && focusKey !== lastFocus.current) {
      map.setView([lat, lon], Math.max(map.getZoom(), 15));
      lastFocus.current = focusKey;
    }
  }, [focusKey, lat, lon, map]);

  return null;
}

export function MapPage() {
  const { status, online } = useBackend();
  const view = status ? normalizeStatus(status) : null;
  const drops = useDrops();
  const weatherLat = view?.lat === null || view?.lat === undefined ? null : Number(view.lat.toFixed(4));
  const weatherLon = view?.lon === null || view?.lon === undefined ? null : Number(view.lon.toFixed(4));
  const weather = useWeather(weatherLat, weatherLon);
  const [focusKey, setFocusKey] = useState(0);
  const [showTrack, setShowTrack] = useState(false);
  const [track, setTrack] = useState<Array<[number, number]>>([]);
  const lastTrackPoint = useRef<[number, number] | null>(null);

  const lat = view?.lat ?? null;
  const lon = view?.lon ?? null;
  const dronePosition: [number, number] | null =
    typeof lat === "number" && typeof lon === "number" && isValidCoord(lat, lon) ? [lat, lon] : null;
  const hasPosition = dronePosition !== null;
  const nextWpLat = status?.mission.next_wp_lat ?? null;
  const nextWpLon = status?.mission.next_wp_lon ?? null;
  const waypointPosition: [number, number] | null =
    typeof nextWpLat === "number" && typeof nextWpLon === "number" && isValidCoord(nextWpLat, nextWpLon)
      ? [nextWpLat, nextWpLon]
      : null;
  const dropPoints = drops.drops.filter((drop) => isValidCoord(drop.lat, drop.lon));
  const latestDrop = drops.drops.length ? [...drops.drops].sort((a, b) => b.time - a.time)[0] : null;
  const currentWeather = weather.forecast?.current ?? null;

  useEffect(() => {
    if (!showTrack || lat === null || lon === null || !isValidCoord(lat, lon)) return;
    const next: [number, number] = [lat, lon];
    const previous = lastTrackPoint.current;
    if (previous && distanceMeters(previous[0], previous[1], next[0], next[1]) < 3) return;
    lastTrackPoint.current = next;
    setTrack((current) => [...current.slice(-499), next]);
  }, [showTrack, lat, lon]);

  return (
    <div className="dcc-page">
      <div className="dcc-page-head">
        <div>
          <span className="dcc-kicker">POSITION & DROP HISTORY</span>
          <h1>Peta</h1>
          <p>Posisi drone, waypoint, riwayat drop, dan cuaca BMKG di sekitar lokasi.</p>
        </div>
        <div className="dcc-page-actions">
          <Badge tone={online ? "online" : "danger"}>{online ? "BACKEND ONLINE" : "BACKEND OFFLINE"}</Badge>
          <Badge tone={hasPosition ? "online" : "warning"}>{hasPosition ? `${formatCoord(lat)}, ${formatCoord(lon)}` : "POSISI BELUM ADA"}</Badge>
          <button className="dcc-button ghost" onClick={() => setFocusKey((value) => value + 1)} disabled={!hasPosition}>
            <Icon name="crosshair" size={14} />Pusatkan drone
          </button>
        </div>
      </div>

      <div className="dcc-map-layout">
        <Panel
          title="Peta operasi"
          kicker="OpenStreetMap"
          icon="map"
          className="dcc-map-panel"
          action={
            <label className="dcc-check compact">
              <input type="checkbox" checked={showTrack} onChange={(event) => setShowTrack(event.target.checked)} />
              <span>Jejak sesi lokal</span>
            </label>
          }
        >
          <div className="dcc-map-canvas">
            <MapContainer center={DEFAULT_CENTER} zoom={5} scrollWheelZoom className="dcc-map">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapController lat={lat} lon={lon} focusKey={focusKey} />

              {dronePosition && (
                <Marker position={dronePosition} icon={DRONE_ICON}>
                  <Popup>
                    <strong>Drone</strong><br />
                    Mode: {view?.mode ?? "--"}<br />
                    Altitude: {fmt(view?.altitudeM, 1)} m<br />
                    Ground speed: {fmt(view?.groundSpeedMps, 1)} m/s<br />
                    GPS: {gpsFixLabel(view?.gpsFix)}
                  </Popup>
                </Marker>
              )}

              {waypointPosition && (
                <Marker position={waypointPosition} icon={WAYPOINT_ICON}>
                  <Popup>
                    <strong>Next waypoint</strong><br />
                    {formatCoord(nextWpLat)}, {formatCoord(nextWpLon)}<br />
                    Jarak: {fmt(status?.mission.wp_distance_m, 0)} m<br />
                    Bearing: {fmt(status?.mission.target_bearing_deg, 0)}°
                  </Popup>
                </Marker>
              )}

              {dropPoints.map((drop, index) => (
                <Marker key={`${drop.time}-${index}`} position={[drop.lat as number, drop.lon as number]} icon={DROP_ICON}>
                  <Popup>
                    <strong>Drop #{index + 1}</strong><br />
                    {formatTimestamp(drop.time)}<br />
                    Thrust: {fmt(drop.thrust, 0)}%<br />
                    Durasi: {fmt(drop.duration, 1)} s
                  </Popup>
                </Marker>
              ))}

              {showTrack && track.length > 1 && <Polyline positions={track} pathOptions={{ color: "#d16a2f", weight: 3 }} />}
            </MapContainer>

            {!hasPosition && (
              <div className="dcc-map-empty">
                <StateView kind="empty" title="Menunggu GPS drone" detail="Marker drone, waypoint, dan cuaca akan muncul setelah koordinat tersedia." />
              </div>
            )}
          </div>

          <div className="dcc-map-legend">
            <span><i className="drone" />Drone</span>
            <span><i className="waypoint" />Next waypoint</span>
            <span><i className="drop" />Titik drop</span>
            {showTrack && <span><i className="track" />Jejak sesi lokal — tidak disimpan backend</span>}
          </div>
        </Panel>

        <div className="dcc-map-side">
          <Panel title="Cuaca BMKG" kicker="Lokasi drone" icon="cloud">
            <WeatherPanel forecast={weather.forecast} state={weather.state} error={weather.error} onReload={() => void weather.reload()} />
          </Panel>

          <Panel title="Ringkasan peta" kicker="Sumber data" icon="route">
            <div className="dcc-metric-grid cols-2">
              <Metric label="Latitude" value={formatCoord(lat)} />
              <Metric label="Longitude" value={formatCoord(lon)} />
              <Metric label="Waypoint" value={status?.mission.current_wp != null && status?.mission.total_wp != null ? `${status.mission.current_wp}/${status.mission.total_wp}` : "--"} />
              <Metric label="Jarak WP" value={fmt(status?.mission.wp_distance_m, 0)} unit="m" />
              <Metric label="Total drop" value={fmt(drops.drops.length)} />
              <Metric label="Titik valid" value={fmt(dropPoints.length)} />
              <Metric label="Drop terakhir" value={latestDrop ? formatTimestamp(latestDrop.time) : "--"} />
              <Metric label="Angin BMKG" value={currentWeather?.windSpeedMps == null ? "--" : fmt(currentWeather.windSpeedMps * 3.6, 1)} unit="km/j" />
            </div>
            <p className="dcc-muted-note">Backend tidak menyimpan flight path. Jejak hanya berasal dari akumulasi browser saat opsi diaktifkan.</p>
          </Panel>
        </div>
      </div>

      <Panel
        title="Riwayat drop"
        kicker="GET /drops"
        icon="drop"
        action={<button className="dcc-button ghost" onClick={() => void drops.refresh()} disabled={drops.loading}><Icon name="refresh" size={14} />{drops.loading ? "Memuat..." : "Muat ulang"}</button>}
      >
        {drops.error ? (
          <StateView kind="error" title="Riwayat drop gagal dimuat" detail={drops.error} action={<button className="dcc-button ghost" onClick={() => void drops.refresh()}>Coba lagi</button>} />
        ) : (
          <DataTable
            rows={drops.drops}
            rowKey={(drop, index) => `${drop.time}-${index}`}
            columns={[
              { key: "time", label: "Waktu", render: (drop) => formatTimestamp(drop.time) },
              { key: "lat", label: "Latitude", render: (drop) => formatCoord(drop.lat) },
              { key: "lon", label: "Longitude", render: (drop) => formatCoord(drop.lon) },
              { key: "thrust", label: "Thrust", render: (drop) => `${fmt(drop.thrust, 0)}%`, align: "right" },
              { key: "duration", label: "Durasi", render: (drop) => `${fmt(drop.duration, 1)} s`, align: "right" },
              { key: "coord", label: "Koordinat", render: (drop) => isValidCoord(drop.lat, drop.lon) ? <Badge tone="online">ADA</Badge> : <Badge tone="warning">TIDAK ADA</Badge> },
            ]}
            empty="Belum ada riwayat drop dari backend."
          />
        )}
      </Panel>
    </div>
  );
}
