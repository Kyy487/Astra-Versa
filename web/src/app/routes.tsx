import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./AppShell";
import { TelemetryPage } from "../pages/telemetry/TelemetryPage";
import { OperationsPage } from "../pages/operations/OperationsPage";
import { MapPage } from "../pages/map/MapPage";
import { CameraPage } from "../pages/camera/CameraPage";
import { SystemPage } from "../pages/system/SystemPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<TelemetryPage />} />
        <Route path="operasi" element={<OperationsPage />} />
        <Route path="peta" element={<MapPage />} />
        <Route path="kamera" element={<CameraPage />} />
        <Route path="sistem" element={<SystemPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
