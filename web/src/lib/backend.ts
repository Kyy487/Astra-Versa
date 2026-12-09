export type MotorStatus = {
  id: number;
  pwm: number;
  percent: number;
};

export type TimeInfo = {
  utc: string;
  boot_ms: number | null;
};

export type BatteryStatus = {
  capacity_mah: number;
  used_mah: number;
  remaining_mah: number;
  remaining_percent: number;
  avg_current: number | null;
  estimated_minutes_left: number | null;
  low: boolean;
};

export type PowerInfo = {
  source: string | null;
  battery_id: number | null;
  remaining_percent: number | null;
  energy_consumed_wh: number | null;
  energy_capacity_wh: number | null;
  cell_voltages_v: number[] | null;
  temperature_c: number | null;
  load_percent: number | null;
  usb_connected: boolean | null;
  power_brick_out: boolean | null;
};

export type GpsInfo = {
  fix_type: number | null;
  satellites_visible: number | null;
  hdop: number | null;
  vdop: number | null;
  alt_msl_m: number | null;
  speed_mps: number | null;
  cog_deg: number | null;
  rtk_status: string | null;
};

export type NavInfo = {
  alt_amsl_m: number | null;
  alt_rel_m: number | null;
  airspeed_mps: number | null;
  groundspeed_mps: number | null;
  climb_mps: number | null;
  throttle_percent: number | null;
  heading_deg: number | null;
  cog_deg: number | null;
  vx_mps: number | null;
  vy_mps: number | null;
  vz_mps: number | null;
  wind_speed_mps: number | null;
  wind_direction_deg: number | null;
  wind_source: string | null;
  alt_agl_m: number | null;
  alt_agl_source: string | null;
};

export type MissionInfo = {
  current_wp: number | null;
  total_wp: number | null;
  next_wp_lat: number | null;
  next_wp_lon: number | null;
  wp_distance_m: number | null;
  target_bearing_deg: number | null;
  nav_bearing_deg: number | null;
  nav_roll_deg: number | null;
  nav_pitch_deg: number | null;
  xtrack_error_m: number | null;
  state: string | null;
};

export type SeedStatus = {
  loaded: number;
  dropped: number;
  remaining: number;
};

export type HealthInfo = {
  prearm_ok: boolean | null;
  ekf_ok: boolean | null;
  ekf_flags: number | null;
  sensor_present: number | null;
  sensor_enabled: number | null;
  sensor_health: number | null;
  vibration_x: number | null;
  vibration_y: number | null;
  vibration_z: number | null;
  clipping_events: number | null;
  comm_drop_rate: number | null;
  comm_errors: number | null;
  failsafe: string[];
};

export type LinkInfo = {
  rssi: number | null;
  remrssi: number | null;
  noise: number | null;
  remnoise: number | null;
  rx_errors: number | null;
  fixed: number | null;
  txbuf_percent: number | null;
};

export type ServoChannel = {
  channel: number;
  pwm: number;
  percent: number | null;
  function: string | null;
};

export type LastDrop = {
  time: string;
  channel: number;
  pwm: number;
  ack_result: string;
  drop_id: string | null;
};

export type ServoInfo = {
  channels: ServoChannel[];
  last_drop: LastDrop | null;
};

export type StatusMessage = {
  time: string;
  severity: number;
  text: string;
  component: number | null;
};

export type DroneStatus = {
  schema_version: number;
  connected: boolean;
  mode: string | null;
  armed: boolean;
  lat: number | null;
  lon: number | null;
  alt: number | null;
  pitch: number | null;
  roll: number | null;
  yaw: number | null;
  speed: number | null;
  voltage: number | null;
  current: number | null;
  gps_fix: number | null;
  satellites: number | null;
  motors: MotorStatus[] | null;
  battery: BatteryStatus;
  seed: SeedStatus;
  gps: GpsInfo;
  nav: NavInfo;
  mission: MissionInfo;
  servo: ServoInfo;
  avg_speed: number | null;
  time: TimeInfo;
  power: PowerInfo;
  health: HealthInfo;
  link: LinkInfo;
  messages: StatusMessage[];
};

export type MqttTopicsInfo = {
  online: string;
  status: string;
  drop_event: string;
  response: string;
  commands: Record<string, string>;
};

export type MqttInfo = {
  enabled: boolean;
  commands_enabled: boolean;
  connected: boolean;
  host: string;
  port: number;
  ws_port: number;
  base_topic: string;
  topics: MqttTopicsInfo;
};

export type DropRecord = {
  time: number;
  lat: number | null;
  lon: number | null;
  thrust: number;
  duration: number;
};

export type MavlinkMessageStat = {
  type: string;
  count: number;
  age_s: number;
  avg_hz: number;
};

export type MavlinkDebug = {
  connection: string;
  connected: boolean;
  has_link: boolean;
  messages: MavlinkMessageStat[];
};

export type ThrusterStopResult = {
  stopped: boolean;
};

export type SeedLoadRequest = {
  loaded: number;
};

export type SeedLoadResult = {
  loaded: number;
  dropped: number;
};

export type DropConfigRequest = {
  thrust_percent?: number;
  duration_s?: number;
};

export type DropConfig = {
  servo_channel: number;
  thrust_percent: number;
  duration_s: number;
  seeds_per_drop: number;
  pwm_min: number;
  pwm_max: number;
};

export type BatteryConfig = {
  capacity_mah: number;
  cells: number;
  min_safe_percent: number;
};

export type ThrusterTarget = "seeder" | "motor_1" | "motor_2" | "motor_3" | "motor_4" | "all_motors";

export type ThrusterTestRequest = {
  target: ThrusterTarget;
  thrust_percent: number;
  duration_s: number;
};

export type ThrusterTestResult = {
  target: string;
  thrust: number;
  duration: number;
  pwm: number | null;
  total_duration: number | null;
};

type ApiErrorDetail = {
  loc?: Array<string | number>;
  msg?: string;
  type?: string;
};

type ApiErrorPayload = {
  detail?: string | ApiErrorDetail[];
  message?: string;
  code?: string;
};

const configuredBaseUrl = import.meta.env.VITE_BACKEND_URL?.trim();
const defaultBaseUrl = `${window.location.protocol}//${window.location.hostname}:8000`;

export const backendBaseUrl = (configuredBaseUrl || defaultBaseUrl).replace(/\/+$/, "");
export const backendWsUrl = `${backendBaseUrl.replace(/^http/, "ws")}/ws`;
export const videoStreamUrl = `${backendBaseUrl}/video`;

function detailMessage(detail: string | ApiErrorDetail[]): string | null {
  if (typeof detail === "string") return detail;
  const messages = detail
    .map((item) => {
      const location = item.loc?.filter((part) => part !== "body").join(".");
      return [location, item.msg].filter(Boolean).join(": ");
    })
    .filter(Boolean);
  return messages.length ? messages.join("; ") : null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${backendBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const payload = (await response.json()) as ApiErrorPayload;
      message = (payload.detail ? detailMessage(payload.detail) : null) ?? payload.message ?? message;
    } catch {
      message = response.statusText || message;
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

function postJson<T>(path: string, body: object) {
  return request<T>(path, { method: "POST", body: JSON.stringify(body) });
}

export function fetchStatus() {
  return request<DroneStatus>("/status");
}

export function fetchMqttInfo() {
  return request<MqttInfo>("/mqtt");
}

export function fetchDrops() {
  return request<DropRecord[]>("/drops");
}

export function fetchMavlinkDebug() {
  return request<MavlinkDebug>("/debug/mavlink");
}

export function triggerDrop() {
  return request<DropRecord>("/drop", { method: "POST" });
}

export function stopThruster() {
  return request<ThrusterStopResult>("/thruster/stop", { method: "POST" });
}

export function loadSeed(body: SeedLoadRequest) {
  return postJson<SeedLoadResult>("/seed/load", body);
}

export function configureDrop(body: DropConfigRequest) {
  return postJson<DropConfig>("/drop/config", body);
}

export function configureBattery(body: BatteryConfig) {
  return postJson<BatteryConfig>("/battery", body);
}

export function testThruster(body: ThrusterTestRequest) {
  return postJson<ThrusterTestResult>("/thruster/test", body);
}
