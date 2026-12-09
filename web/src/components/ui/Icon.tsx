import type { ReactNode } from "react";

export type IconName =
  | "alert"
  | "arrow-down"
  | "arrow-up"
  | "battery"
  | "camera"
  | "check"
  | "chevron"
  | "clock"
  | "close"
  | "cloud"
  | "compass"
  | "cpu"
  | "crosshair"
  | "download"
  | "drop"
  | "expand"
  | "gauge"
  | "home"
  | "humidity"
  | "link"
  | "location"
  | "map"
  | "message"
  | "motor"
  | "operations"
  | "play"
  | "power"
  | "rain"
  | "refresh"
  | "route"
  | "satellite"
  | "seed"
  | "server"
  | "settings"
  | "signal"
  | "stop"
  | "system"
  | "telemetry"
  | "temperature"
  | "vis"
  | "warning"
  | "wind";

const paths: Record<IconName, ReactNode> = {
  alert: <><path d="M12 3 2.8 20h18.4L12 3Z" /><path d="M12 9v4M12 17h.01" /></>,
  "arrow-down": <path d="M12 4v16m0 0-5-5m5 5 5-5" />,
  "arrow-up": <path d="M12 20V4m0 0-5 5m5-5 5 5" />,
  battery: <><rect x="3" y="7" width="16" height="10" rx="2" /><path d="M21 10v4M7 10v4" /></>,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4V8Z" /><circle cx="12" cy="13" r="3.5" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  cloud: <path d="M7 18h10a4 4 0 0 0 .7-7.9A6 6 0 0 0 6.2 9.4 4.5 4.5 0 0 0 7 18Z" />,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15 9-2 6-4-4 6-2Z" /></>,
  cpu: <><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" /></>,
  crosshair: <><circle cx="12" cy="12" r="5" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></>,
  download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4" /><path d="M4 19h16" /></>,
  drop: <path d="M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12Z" />,
  expand: <><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></>,
  gauge: <><path d="M4 18a8 8 0 1 1 16 0" /><path d="m12 14 4-4" /><circle cx="12" cy="14" r="1.5" /></>,
  home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
  humidity: <><path d="M12 3s5 6 5 10a5 5 0 0 1-10 0c0-4 5-10 5-10Z" /><path d="M9 15h6" /></>,
  link: <><path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2" /><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2" /></>,
  location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" /><path d="M9 3v15M15 6v15" /></>,
  message: <><path d="M4 4h16v13H8l-4 4V4Z" /><path d="M8 9h8M8 13h5" /></>,
  motor: <><circle cx="12" cy="12" r="4" /><path d="M12 2v6M12 16v6M2 12h6M16 12h6" /></>,
  operations: <><path d="M4 7h16M4 12h16M4 17h16" /><circle cx="8" cy="7" r="2" /><circle cx="15" cy="12" r="2" /><circle cx="10" cy="17" r="2" /></>,
  play: <path d="m8 5 11 7-11 7V5Z" />,
  power: <><path d="M12 2v9" /><path d="M6.4 5.6a8 8 0 1 0 11.2 0" /></>,
  rain: <><path d="M7 15h10a4 4 0 0 0 .7-7.9A6 6 0 0 0 6.2 6.4 4.5 4.5 0 0 0 7 15Z" /><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.3-5.7" /><path d="M20 4v6h-6" /></>,
  route: <><circle cx="5" cy="6" r="2" /><circle cx="19" cy="18" r="2" /><path d="M7 6h5a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8" /></>,
  satellite: <><path d="m7 17-4 4M14 10l7-7M16 2l6 6M2 16l6 6M9 8l7 7-4 4-7-7 4-4Z" /><path d="M12 12 9 9" /></>,
  seed: <><path d="M19 4C11 4 5 9 5 16c7 0 12-5 14-12Z" /><path d="M5 20c2-6 6-9 11-12" /></>,
  server: <><rect x="4" y="4" width="16" height="6" rx="2" /><rect x="4" y="14" width="16" height="6" rx="2" /><path d="M8 7h.01M8 17h.01" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19 13.5v-3l-2-.7-.7-1.7.9-1.9-2.1-2.1-1.9.9-1.7-.7-.7-2h-3l-.7 2-1.7.7-1.9-.9-2.1 2.1.9 1.9-.7 1.7-2 .7v3l2 .7.7 1.7-.9 1.9 2.1 2.1 1.9-.9 1.7.7.7 2h3l.7-2 1.7-.7 1.9.9 2.1-2.1-.9-1.9.7-1.7 2-.4Z" transform="translate(2) scale(.83)" /></>,
  signal: <><path d="M4 18h2M9 14h2v4H9zM14 10h2v8h-2zM19 6h2v12h-2z" /></>,
  stop: <rect x="6" y="6" width="12" height="12" rx="1" />,
  system: <><path d="M4 5h16v6H4zM4 13h16v6H4z" /><path d="M8 8h.01M8 16h.01" /></>,
  telemetry: <><path d="M3 12h4l2-6 4 12 2-6h6" /><path d="M3 20h18" /></>,
  temperature: <><path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0Z" /><path d="M12 9v7" /></>,
  vis: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  warning: <><path d="M12 3 2.8 20h18.4L12 3Z" /><path d="M12 9v4M12 17h.01" /></>,
  wind: <><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a2 2 0 1 1-2 2M3 16h8" /></>,
};

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
