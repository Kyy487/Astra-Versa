export function fmt(value: number | null | undefined, digits = 0, fallback = "--"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return fallback;
  return value.toFixed(digits);
}

export function clampPercent(value: number | null | undefined): number {
  if (value === null || value === undefined || Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

export function gpsFixLabel(fix: number | null | undefined): string {
  if (fix === null || fix === undefined) return "--";
  if (fix <= 1) return "NO FIX";
  if (fix === 2) return "2D FIX";
  if (fix === 3) return "3D FIX";
  if (fix === 4) return "DGPS";
  if (fix === 5) return "RTK FLOAT";
  return "RTK FIXED";
}

function toDate(value: string | number): Date {
  const date = new Date(typeof value === "number" && value < 1e11 ? value * 1000 : value);
  return date;
}

export function formatClock(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "--";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "--";
  return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function formatTimestamp(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "--";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "--";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function severityLabel(severity: number | string | null | undefined): string {
  if (typeof severity === "number") {
    if (severity <= 2) return "Critical";
    if (severity === 3) return "Error";
    if (severity === 4) return "Peringatan";
    if (severity === 5) return "Notice";
    if (severity === 6) return "Info";
    return "Debug";
  }

  const normalized = severity?.toLowerCase();
  if (normalized === "error" || normalized === "critical" || normalized === "emergency") return "Error";
  if (normalized === "warning" || normalized === "warn") return "Peringatan";
  return "Info";
}

export function valueText(value: unknown, digits = 2): string {
  if (value === null || value === undefined || value === "") return "--";
  if (typeof value === "boolean") return value ? "YES" : "NO";
  if (typeof value === "number") {
    if (Number.isNaN(value)) return "--";
    return Number.isInteger(value) ? String(value) : value.toFixed(digits);
  }
  if (Array.isArray(value)) {
    if (!value.length) return "--";
    return value
      .map((item) => (typeof item === "number" && !Number.isInteger(item) ? item.toFixed(digits) : String(item)))
      .join(", ");
  }
  return String(value);
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return "Terjadi kesalahan";
}
