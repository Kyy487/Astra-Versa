import { useCallback, useEffect, useState } from "react";
import { fetchMavlinkDebug, type MavlinkDebug } from "../lib/backend";
import { errorMessage } from "../lib/format";

type MavlinkState = {
  debug: MavlinkDebug | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useMavlinkDebug(enabled: boolean): MavlinkState {
  const [debug, setDebug] = useState<MavlinkDebug | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const next = await fetchMavlinkDebug();
      setDebug(next);
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);

    const load = async () => {
      try {
        const next = await fetchMavlinkDebug();
        if (!cancelled) {
          setDebug(next);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    const timer = window.setInterval(load, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [enabled]);

  return { debug, loading, error, refresh };
}
