import { useCallback, useEffect, useState } from "react";
import { fetchDrops, type DropRecord } from "../lib/backend";
import { errorMessage } from "../lib/format";

type DropsState = {
  drops: DropRecord[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useDrops(): DropsState {
  const [drops, setDrops] = useState<DropRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const next = await fetchDrops();
      setDrops(next);
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const next = await fetchDrops();
        if (!cancelled) {
          setDrops(next);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    const timer = window.setInterval(load, 15000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  return { drops, loading, error, refresh };
}
