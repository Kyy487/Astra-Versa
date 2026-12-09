import { useCallback, useEffect, useState } from "react";
import {
  backendWsUrl,
  fetchMqttInfo,
  fetchStatus,
  type DroneStatus,
  type MqttInfo,
} from "../lib/backend";
import { errorMessage } from "../lib/format";

export type WsState = "connecting" | "open" | "closed" | "polling";

export type BackendState = {
  status: DroneStatus | null;
  mqtt: MqttInfo | null;
  online: boolean;
  lastUpdate: number | null;
  dataAge: number | null;
  stale: boolean;
  wsState: WsState;
  reconnectAttempt: number;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useBackendStatus(): BackendState {
  const [status, setStatus] = useState<DroneStatus | null>(null);
  const [mqtt, setMqtt] = useState<MqttInfo | null>(null);
  const [online, setOnline] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [wsState, setWsState] = useState<WsState>("connecting");
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const applyStatus = useCallback((next: DroneStatus) => {
    setStatus(next);
    setOnline(true);
    setLastUpdate(Date.now());
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    try {
      applyStatus(await fetchStatus());
    } catch (err) {
      setOnline(false);
      setError(errorMessage(err));
    }
  }, [applyStatus]);

  useEffect(() => {
    let cancelled = false;
    let socket: WebSocket | null = null;
    let reconnectTimer = 0;
    let pollTimer = 0;
    let mqttTimer = 0;
    let attempts = 0;
    let polling = false;

    const poll = async () => {
      try {
        const next = await fetchStatus();
        if (!cancelled) applyStatus(next);
      } catch (err) {
        if (!cancelled) {
          setOnline(false);
          setError(errorMessage(err));
        }
      }
    };

    const stopPolling = () => {
      if (pollTimer) {
        window.clearInterval(pollTimer);
        pollTimer = 0;
      }
      polling = false;
    };

    const startPolling = () => {
      if (cancelled) return;
      setWsState("polling");
      if (polling) return;
      polling = true;
      void poll();
      pollTimer = window.setInterval(() => {
        void poll();
      }, 2000);
    };

    const updateMqtt = async () => {
      try {
        const next = await fetchMqttInfo();
        if (!cancelled) setMqtt(next);
      } catch {
        if (!cancelled) setMqtt(null);
      }
    };

    const connect = () => {
      if (cancelled) return;
      setWsState("connecting");

      try {
        socket = new WebSocket(backendWsUrl);
      } catch (err) {
        setError(errorMessage(err));
        startPolling();
        return;
      }

      socket.onopen = () => {
        attempts = 0;
        setReconnectAttempt(0);
        setWsState("open");
        setOnline(true);
        setError(null);
        stopPolling();
        void updateMqtt();
      };

      socket.onmessage = (event) => {
        try {
          applyStatus(JSON.parse(event.data) as DroneStatus);
        } catch {
          setError("Payload status tidak valid");
        }
      };

      socket.onerror = () => {
        setError("Koneksi WebSocket bermasalah");
      };

      socket.onclose = () => {
        if (cancelled) return;
        socket = null;
        setWsState("closed");
        setOnline(false);
        setError((current) => current ?? "WebSocket terputus");
        startPolling();

        const delay = Math.min(1000 * 2 ** attempts, 10000);
        attempts += 1;
        setReconnectAttempt(attempts);
        reconnectTimer = window.setTimeout(connect, delay);
      };
    };

    void updateMqtt();
    void poll();
    connect();

    mqttTimer = window.setInterval(() => {
      void updateMqtt();
    }, 10000);

    return () => {
      cancelled = true;
      if (socket) {
        socket.onclose = null;
        socket.close();
      }
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      stopPolling();
      if (mqttTimer) window.clearInterval(mqttTimer);
    };
  }, [applyStatus]);

  const dataAge = lastUpdate === null ? null : Math.max(0, now - lastUpdate);
  const stale = dataAge !== null && dataAge > 5000;

  return {
    status,
    mqtt,
    online,
    lastUpdate,
    dataAge,
    stale,
    wsState,
    reconnectAttempt,
    error,
    refresh,
  };
}
