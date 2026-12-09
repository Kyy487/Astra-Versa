import { useCallback, useEffect, useState } from "react";
import { clearWeatherCache, fetchWeather, type WeatherForecast } from "../lib/bmkg";
import { errorMessage } from "../lib/format";
import { isValidCoord } from "../lib/geo";

export type WeatherState = "idle" | "loading" | "ready" | "error";

type WeatherResult = {
  forecast: WeatherForecast | null;
  state: WeatherState;
  error: string | null;
  reload: () => Promise<void>;
};

export function useWeather(
  lat: number | null | undefined,
  lon: number | null | undefined,
  enabled = true,
): WeatherResult {
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [state, setState] = useState<WeatherState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(async () => {
    clearWeatherCache();
    setReloadKey((value) => value + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setState("idle");
      return;
    }
    if (typeof lat !== "number" || typeof lon !== "number" || !isValidCoord(lat, lon)) {
      setForecast(null);
      setError(null);
      setState("idle");
      return;
    }

    let cancelled = false;
    setState("loading");
    setError(null);

    const load = async () => {
      try {
        const next = await fetchWeather(lat, lon);
        if (!cancelled) {
          setForecast(next);
          setState("ready");
        }
      } catch (err) {
        if (!cancelled) {
          setError(errorMessage(err));
          setState("error");
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [enabled, lat, lon, reloadKey]);

  return { forecast, state, error, reload };
}
