import { createContext, useContext, type ReactNode } from "react";
import { useBackendStatus, type BackendState } from "../hooks/useBackendStatus";

const BackendContext = createContext<BackendState | null>(null);

export function BackendProvider({ children }: { children: ReactNode }) {
  const value = useBackendStatus();
  return <BackendContext.Provider value={value}>{children}</BackendContext.Provider>;
}

export function useBackend(): BackendState {
  const value = useContext(BackendContext);
  if (!value) throw new Error("useBackend harus dipakai di dalam BackendProvider");
  return value;
}
