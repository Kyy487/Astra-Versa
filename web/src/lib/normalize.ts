import type { DroneStatus } from "./backend";
import { clampPercent } from "./format";

export type StatusView = {
  raw: DroneStatus;
  connected: boolean;
  mode: string | null;
  armed: boolean;
  lat: number | null;
  lon: number | null;
  altitudeM: number | null;
  altitudeSource: string;
  groundSpeedMps: number | null;
  groundSpeedSource: string;
  headingDeg: number | null;
  headingSource: string;
  gpsFix: number | null;
  gpsFixSource: string;
  satellites: number | null;
  satellitesSource: string;
  batteryPercent: number | null;
  batteryPercentSource: string;
  seedRemainingPercent: number | null;
  readiness: number | null;
};

function firstNumber(
  values: Array<{ source: string; value: number | null | undefined }>,
): { value: number | null; source: string } {
  for (const item of values) {
    if (item.value !== null && item.value !== undefined && !Number.isNaN(item.value)) {
      return { value: item.value, source: item.source };
    }
  }
  return { value: null, source: "Tidak tersedia" };
}

export function normalizeStatus(status: DroneStatus): StatusView {
  const altitude = firstNumber([
    { source: "nav.alt_rel_m", value: status.nav?.alt_rel_m },
    { source: "nav.alt_agl_m", value: status.nav?.alt_agl_m },
  ]);
  const groundSpeed = firstNumber([
    { source: "nav.groundspeed_mps", value: status.nav?.groundspeed_mps },
    { source: "gps.speed_mps", value: status.gps?.speed_mps },
  ]);
  const heading = firstNumber([
    { source: "nav.heading_deg", value: status.nav?.heading_deg },
    { source: "yaw", value: status.yaw },
  ]);
  const gpsFix = firstNumber([
    { source: "gps.fix_type", value: status.gps?.fix_type },
    { source: "gps_fix", value: status.gps_fix },
  ]);
  const satellites = firstNumber([
    { source: "gps.satellites_visible", value: status.gps?.satellites_visible },
    { source: "satellites", value: status.satellites },
  ]);
  const batteryPercent = firstNumber([
    { source: "battery.remaining_percent", value: status.battery?.remaining_percent },
    { source: "power.remaining_percent", value: status.power?.remaining_percent },
  ]);

  const seedRemainingPercent =
    status.seed && status.seed.loaded > 0
      ? clampPercent((status.seed.remaining / status.seed.loaded) * 100)
      : null;

  const healthChecks = [
    status.health?.prearm_ok,
    status.health?.ekf_ok,
    status.health?.failsafe ? status.health.failsafe.length === 0 : null,
  ].filter((value): value is boolean => typeof value === "boolean");
  const readiness = healthChecks.length
    ? Math.round((healthChecks.filter(Boolean).length / healthChecks.length) * 100)
    : null;

  return {
    raw: status,
    connected: status.connected,
    mode: status.mode,
    armed: status.armed,
    lat: status.lat,
    lon: status.lon,
    altitudeM: altitude.value,
    altitudeSource: altitude.source,
    groundSpeedMps: groundSpeed.value,
    groundSpeedSource: groundSpeed.source,
    headingDeg: heading.value,
    headingSource: heading.source,
    gpsFix: gpsFix.value,
    gpsFixSource: gpsFix.source,
    satellites: satellites.value,
    satellitesSource: satellites.source,
    batteryPercent: batteryPercent.value,
    batteryPercentSource: batteryPercent.source,
    seedRemainingPercent,
    readiness,
  };
}
