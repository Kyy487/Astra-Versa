export type WeatherSlot = {
  datetime: string | null;
  localTime: string | null;
  temperatureC: number | null;
  description: string | null;
  windSpeedMps: number | null;
  windDirection: string | null;
  humidity: number | null;
  rainMm: number | null;
  visibility: string | null;
  weatherCode: number | null;
  analysisDate: string | null;
};

export type WeatherForecast = {
  location: string;
  adm4: string;
  slots: WeatherSlot[];
  current: WeatherSlot | null;
  upcoming: WeatherSlot[];
  fetchedAt: number;
};

export type WeatherRisk = {
  level: "ok" | "warn" | "danger";
  label: string;
  reason: string;
};

type CacheEntry<T> = {
  expires: number;
  value: T;
};

type BmkgLocation = {
  adm4?: string;
  kecamatan?: string;
  kotkab?: string;
  provinsi?: string;
  data?: BmkgLocation;
};

type BmkgForecastEntry = {
  lokasi?: BmkgLocation;
  cuaca?: unknown[];
};

type BmkgForecastPayload = {
  data?: BmkgForecastEntry[];
};

const GEO_TTL = 30 * 60 * 1000;
const FORECAST_TTL = 10 * 60 * 1000;
const geoCache = new Map<string, CacheEntry<BmkgLocation>>();
const forecastCache = new Map<string, CacheEntry<WeatherForecast>>();

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && !Number.isNaN(value) ? value : null;
}

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function parseSlot(item: Record<string, unknown>): WeatherSlot {
  return {
    datetime: stringOrNull(item.datetime) ?? stringOrNull(item.utc_datetime),
    localTime: stringOrNull(item.local_datetime),
    temperatureC: numberOrNull(item.t),
    description: stringOrNull(item.weather_desc),
    windSpeedMps: numberOrNull(item.ws),
    windDirection: stringOrNull(item.wd),
    humidity: numberOrNull(item.hu),
    rainMm: numberOrNull(item.tp),
    visibility: stringOrNull(item.vs_text),
    weatherCode: numberOrNull(item.weather),
    analysisDate: stringOrNull(item.analysis_date),
  };
}

function slotTime(slot: WeatherSlot): number | null {
  if (!slot.datetime) return null;
  const parsed = Date.parse(slot.datetime);
  return Number.isNaN(parsed) ? null : parsed;
}

function pickCurrent(slots: WeatherSlot[]): WeatherSlot | null {
  if (!slots.length) return null;
  const now = Date.now();
  let current: WeatherSlot | null = null;
  for (const slot of slots) {
    const time = slotTime(slot);
    if (time === null) continue;
    if (time <= now) current = slot;
    else break;
  }
  return current ?? slots[0];
}

function pickUpcoming(slots: WeatherSlot[]): WeatherSlot[] {
  const now = Date.now();
  return slots
    .filter((slot) => {
      const time = slotTime(slot);
      return time !== null && time >= now;
    })
    .slice(0, 8);
}

async function getJson<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(path, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`BMKG HTTP ${response.status}`);
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("BMKG timeout. Periksa koneksi internet.");
    }
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
}

async function resolveLocation(lat: number, lon: number): Promise<BmkgLocation> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = geoCache.get(key);
  if (cached && cached.expires > Date.now()) return cached.value;

  const raw = await getJson<BmkgLocation>(
    `/bmkg-geo/api/df/v1/adm/coord?lat=${lat.toFixed(6)}&lon=${lon.toFixed(6)}`,
  );
  const location = raw.data?.adm4 ? { ...raw, ...raw.data } : raw;
  if (!location.adm4) throw new Error("Lokasi tidak memiliki kode BMKG (adm4).");
  geoCache.set(key, { expires: Date.now() + GEO_TTL, value: location });
  return location;
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherForecast> {
  const location = await resolveLocation(lat, lon);
  const adm4 = location.adm4;
  if (!adm4) throw new Error("Lokasi tidak memiliki kode BMKG (adm4).");

  const cached = forecastCache.get(adm4);
  if (cached && cached.expires > Date.now()) return cached.value;

  const raw = await getJson<BmkgForecastPayload>(
    `/bmkg-api/publik/prakiraan-cuaca?adm4=${encodeURIComponent(adm4)}`,
  );
  const entry = raw.data?.[0];
  if (!entry) throw new Error("Prakiraan BMKG belum tersedia.");

  const slots: WeatherSlot[] = [];
  for (const group of entry.cuaca ?? []) {
    if (!Array.isArray(group)) continue;
    for (const item of group) {
      if (item && typeof item === "object") slots.push(parseSlot(item as Record<string, unknown>));
    }
  }
  if (!slots.length) throw new Error("Slot prakiraan BMKG kosong.");

  const forecastLocation = entry.lokasi ?? location;
  const locationName = [forecastLocation.kecamatan, forecastLocation.kotkab, forecastLocation.provinsi]
    .filter(Boolean)
    .join(", ");

  const forecast: WeatherForecast = {
    location: locationName || "Lokasi drone",
    adm4,
    slots,
    current: pickCurrent(slots),
    upcoming: pickUpcoming(slots),
    fetchedAt: Date.now(),
  };
  forecastCache.set(adm4, { expires: Date.now() + FORECAST_TTL, value: forecast });
  return forecast;
}

export function assessWeatherRisk(slot: WeatherSlot | null): WeatherRisk | null {
  if (!slot) return null;
  const windKmh = slot.windSpeedMps === null ? null : slot.windSpeedMps * 3.6;
  const rain = slot.rainMm;
  const reasons: string[] = [];
  let danger = false;
  let warn = false;

  if (windKmh !== null) {
    reasons.push(`angin ${windKmh.toFixed(1)} km/j`);
    if (windKmh >= 30) danger = true;
    else if (windKmh >= 20) warn = true;
  }
  if (rain !== null) {
    reasons.push(`hujan ${rain.toFixed(1)} mm`);
    if (rain >= 2) danger = true;
    else if (rain > 0) warn = true;
  }
  if (slot.weatherCode !== null && slot.weatherCode >= 95) danger = true;

  if (danger) {
    return {
      level: "danger",
      label: "Cuaca buruk",
      reason: `Tidak disarankan terbang: ${reasons.join(", ")}.`,
    };
  }
  if (warn) {
    return {
      level: "warn",
      label: "Waspada",
      reason: `Perlu waspada: ${reasons.join(", ")}.`,
    };
  }
  if (windKmh === null || rain === null) {
    return {
      level: "warn",
      label: "Data tidak lengkap",
      reason: "Data angin dan hujan belum lengkap; penilaian otomatis dinonaktifkan.",
    };
  }
  return {
    level: "ok",
    label: "Aman terbang",
    reason: `Angin ${windKmh.toFixed(1)} km/j, hujan ${rain.toFixed(1)} mm.`,
  };
}

export function clearWeatherCache() {
  geoCache.clear();
  forecastCache.clear();
}
