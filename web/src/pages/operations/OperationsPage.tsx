import { useState, type FormEvent } from "react";
import { useBackend } from "../../state/BackendContext";
import { normalizeStatus } from "../../lib/normalize";
import {
  configureBattery,
  configureDrop,
  loadSeed,
  stopThruster,
  testThruster,
  triggerDrop,
  type ThrusterTarget,
} from "../../lib/backend";
import { errorMessage, fmt, formatClock, valueText } from "../../lib/format";
import { Icon } from "../../components/ui/Icon";
import { useToast } from "../../components/ui/Toast";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Badge, DataTable, Field, InlineNotice, Metric, Panel, StateView } from "../../components/ui/primitives";

type LogEntry = {
  id: number;
  time: string;
  endpoint: string;
  payload: string;
  result: string;
  status: "success" | "error";
};

const TEST_TARGETS: Array<{ value: ThrusterTarget; label: string }> = [
  { value: "seeder", label: "Seeder / dropper" },
  { value: "motor_1", label: "Motor 1" },
  { value: "motor_2", label: "Motor 2" },
  { value: "motor_3", label: "Motor 3" },
  { value: "motor_4", label: "Motor 4" },
  { value: "all_motors", label: "Semua motor" },
];

export function OperationsPage() {
  const { status, online, refresh } = useBackend();
  const view = status ? normalizeStatus(status) : null;
  const { pushToast } = useToast();
  const [working, setWorking] = useState<string | null>(null);
  const [stopping, setStopping] = useState(false);
  const [modal, setModal] = useState<null | "drop" | "test">(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [logId, setLogId] = useState(0);

  const [seedLoaded, setSeedLoaded] = useState("");
  const [dropThrust, setDropThrust] = useState("");
  const [dropDuration, setDropDuration] = useState("");
  const [batteryCapacity, setBatteryCapacity] = useState("");
  const [batteryCells, setBatteryCells] = useState("6");
  const [batteryMinSafe, setBatteryMinSafe] = useState("25");
  const [testTarget, setTestTarget] = useState<ThrusterTarget>("seeder");
  const [testThrust, setTestThrust] = useState("20");
  const [testDuration, setTestDuration] = useState("2");
  const [propsRemoved, setPropsRemoved] = useState(false);

  const connected = view?.connected ?? false;
  const armed = view?.armed ?? false;
  const seedRemaining = status?.seed.remaining ?? null;
  const motorTest = testTarget !== "seeder";
  const testThrustMax = motorTest ? 30 : 100;
  const testBlocked = motorTest && (armed || !propsRemoved);
  const dropDisabled = !online || !connected || seedRemaining === null || seedRemaining <= 0 || working !== null;

  const addLog = (endpoint: string, payload: unknown, result: string, logStatus: "success" | "error") => {
    const id = logId + 1;
    setLogId(id);
    setLog((current) => [
      {
        id,
        time: formatClock(Date.now()),
        endpoint,
        payload: JSON.stringify(payload),
        result,
        status: logStatus,
      },
      ...current,
    ].slice(0, 30));
  };

  const execute = async <T,>(
    id: string,
    endpoint: string,
    payload: unknown,
    task: () => Promise<T>,
    successMessage: string,
  ): Promise<T | null> => {
    if (working) return null;
    setWorking(id);
    try {
      const result = await task();
      addLog(endpoint, payload, "Berhasil", "success");
      pushToast(successMessage, "success");
      await refresh();
      return result;
    } catch (err) {
      const message = errorMessage(err);
      addLog(endpoint, payload, message, "error");
      pushToast(message, "error");
      return null;
    } finally {
      setWorking(null);
    }
  };

  const handleStop = async () => {
    if (stopping) return;
    setStopping(true);
    try {
      const result = await stopThruster();
      addLog("/thruster/stop", {}, result.stopped ? "Berhasil" : "Tidak dikonfirmasi", result.stopped ? "success" : "error");
      pushToast(result.stopped ? "Stop thruster terkirim" : "Backend tidak mengonfirmasi stop", result.stopped ? "success" : "error");
      await refresh();
    } catch (err) {
      const message = errorMessage(err);
      addLog("/thruster/stop", {}, message, "error");
      pushToast(message, "error");
    } finally {
      setStopping(false);
    }
  };

  const handleSeed = async (event: FormEvent) => {
    event.preventDefault();
    const loaded = Number(seedLoaded);
    if (!Number.isInteger(loaded) || loaded < 0) {
      pushToast("Jumlah benih harus bilangan bulat >= 0", "error");
      return;
    }
    const result = await execute("seed", "/seed/load", { loaded }, () => loadSeed({ loaded }), "Payload benih diperbarui");
    if (result) setSeedLoaded("");
  };

  const handleDropConfig = (event: FormEvent) => {
    event.preventDefault();
    const thrust = dropThrust.trim() === "" ? undefined : Number(dropThrust);
    const duration = dropDuration.trim() === "" ? undefined : Number(dropDuration);
    if (thrust === undefined && duration === undefined) {
      pushToast("Isi minimal satu nilai konfigurasi drop", "error");
      return;
    }
    if (thrust !== undefined && (!Number.isFinite(thrust) || thrust < 0 || thrust > 100)) {
      pushToast("Thrust drop harus 0–100%", "error");
      return;
    }
    if (duration !== undefined && (!Number.isFinite(duration) || duration <= 0 || duration > 10)) {
      pushToast("Durasi drop harus >0 dan maksimal 10 detik", "error");
      return;
    }
    const body = { thrust_percent: thrust, duration_s: duration };
    void execute("drop-config", "/drop/config", body, () => configureDrop(body), "Konfigurasi drop tersimpan");
  };

  const handleBattery = (event: FormEvent) => {
    event.preventDefault();
    const capacity = Number(batteryCapacity);
    const cells = Number(batteryCells);
    const minSafe = Number(batteryMinSafe);
    if (!Number.isInteger(capacity) || capacity <= 0) {
      pushToast("Kapasitas baterai harus bilangan bulat > 0", "error");
      return;
    }
    if (!Number.isInteger(cells) || cells < 1 || cells > 14) {
      pushToast("Jumlah cell harus 1–14", "error");
      return;
    }
    if (!Number.isInteger(minSafe) || minSafe < 0 || minSafe > 100) {
      pushToast("Batas aman harus 0–100%", "error");
      return;
    }
    const body = { capacity_mah: capacity, cells, min_safe_percent: minSafe };
    void execute("battery", "/battery", body, () => configureBattery(body), "Konfigurasi baterai diperbarui");
  };

  const handleDrop = () => {
    setModal(null);
    void execute("drop", "/drop", {}, () => triggerDrop(), "Perintah drop terkirim");
  };

  const handleTest = () => {
    const thrust = Number(testThrust);
    const duration = Number(testDuration);
    if (!Number.isFinite(thrust) || thrust < 0 || thrust > testThrustMax) {
      pushToast(`Thrust tes harus 0–${testThrustMax}%`, "error");
      return;
    }
    if (!Number.isFinite(duration) || duration <= 0 || duration > 10) {
      pushToast("Durasi tes harus >0 dan maksimal 10 detik", "error");
      return;
    }
    const body = { target: testTarget, thrust_percent: thrust, duration_s: duration };
    setModal(null);
    void execute("test", "/thruster/test", body, () => testThruster(body), "Tes thruster dimulai");
  };

  return (
    <div className="dcc-page">
      <div className="dcc-page-head">
        <div>
          <span className="dcc-kicker">CONTROL & CONFIGURATION</span>
          <h1>Operasi</h1>
          <p>Kirim aksi ke payload dan thruster, lalu atur konfigurasi operasional.</p>
        </div>
        <div className="dcc-page-actions">
          <Badge tone={online ? "online" : "danger"}>{online ? "BACKEND ONLINE" : "BACKEND OFFLINE"}</Badge>
          <Badge tone={connected ? "online" : "warning"}>{connected ? "PIXHAWK ONLINE" : "PIXHAWK STANDBY"}</Badge>
          <button className="dcc-button danger-solid" onClick={handleStop} disabled={stopping}>
            <Icon name="stop" size={14} />{stopping ? "Mengirim..." : "Stop Thruster"}
          </button>
        </div>
      </div>

      <div className="dcc-op-grid">
        <Panel title="Kondisi drone" kicker="Status sebelum aksi" icon="telemetry">
          {!view ? (
            <StateView kind={online ? "loading" : "offline"} title={online ? "Menunggu status" : "Backend offline"} detail="Kontrol drop dan tes membutuhkan status drone terbaru." />
          ) : (
            <div className="dcc-op-status">
              <div className="dcc-op-status-top">
                <div><span>Mode</span><strong>{view.mode ?? "--"}</strong></div>
                <Badge tone={armed ? "warning" : "online"}>{armed ? "ARMED" : "DISARMED"}</Badge>
              </div>
              <div className="dcc-metric-grid cols-2">
                <Metric label="Benih tersisa" value={fmt(seedRemaining)} unit="butir" />
                <Metric label="Baterai" value={fmt(view.batteryPercent, 0)} unit="%" tone={status?.battery.low ? "danger" : "online"} />
                <Metric label="GPS" value={view.gpsFix === null ? "--" : view.gpsFix >= 3 ? "3D+" : view.gpsFix === 2 ? "2D" : "NO FIX"} />
                <Metric label="Pre-arm" value={valueText(status?.health.prearm_ok)} />
              </div>
              <div className="dcc-divider" />
              <InlineNotice tone={connected ? "success" : "warning"}>
                {connected ? "Pixhawk terhubung. Aksi drop dan tes dapat dikirim." : "Pixhawk belum terhubung. Aksi yang membutuhkan drone akan ditolak backend."}
              </InlineNotice>
              <InlineNotice tone="info">Tombol stop mengirim POST /thruster/stop dan tidak membutuhkan konfirmasi.</InlineNotice>
            </div>
          )}
        </Panel>

        <Panel title="Kontrol cepat" kicker="Aksi operasional" icon="operations">
          <div className="dcc-action-grid">
            <button className="dcc-action-card drop" onClick={() => setModal("drop")} disabled={dropDisabled}>
              <span className="dcc-icon-box"><Icon name="drop" size={19} /></span>
              <strong>Drop benih</strong>
              <small>{seedRemaining === null ? "Data payload belum tersedia" : seedRemaining > 0 ? `${seedRemaining} butir tersisa` : "Payload kosong"}</small>
            </button>
            <button className="dcc-action-card" onClick={() => setModal("test")} disabled={!online || working !== null}>
              <span className="dcc-icon-box"><Icon name="motor" size={19} /></span>
              <strong>Tes thruster</strong>
              <small>Seeder atau motor 1–4</small>
            </button>
            <button className="dcc-action-card danger" onClick={handleStop} disabled={stopping}>
              <span className="dcc-icon-box"><Icon name="stop" size={19} /></span>
              <strong>Stop thruster</strong>
              <small>Selalu tersedia</small>
            </button>
          </div>

          <div className="dcc-divider" />

          <form className="dcc-form" onSubmit={(event) => { event.preventDefault(); setModal("test"); }}>
            <div className="dcc-form-grid">
              <Field label="Target tes">
                <select value={testTarget} onChange={(event) => {
                  const target = event.target.value as ThrusterTarget;
                  setTestTarget(target);
                  if (target !== "seeder") setTestThrust((value) => String(Math.min(Number(value) || 20, 30)));
                }}>
                  {TEST_TARGETS.map((target) => <option key={target.value} value={target.value}>{target.label}</option>)}
                </select>
              </Field>
              <Field label="Thrust" hint={`Maksimal ${testThrustMax}%`}>
                <input type="number" min={0} max={testThrustMax} value={testThrust} onChange={(event) => setTestThrust(event.target.value)} />
              </Field>
              <Field label="Durasi" hint="Maksimal 10 detik">
                <input type="number" min={0.1} max={10} step={0.1} value={testDuration} onChange={(event) => setTestDuration(event.target.value)} />
              </Field>
            </div>
            {motorTest && (
              <label className="dcc-check">
                <input type="checkbox" checked={propsRemoved} onChange={(event) => setPropsRemoved(event.target.checked)} />
                <span>Baling-baling sudah dilepas</span>
              </label>
            )}
            {motorTest && armed && <InlineNotice tone="danger">Tes motor hanya boleh saat drone disarm.</InlineNotice>}
            {testBlocked && <InlineNotice tone="warning">Lengkapi syarat tes motor sebelum melanjutkan.</InlineNotice>}
            <button className="dcc-button" type="submit" disabled={!online || working !== null || testBlocked}>
              <Icon name="play" size={14} />Lanjutkan tes
            </button>
          </form>
        </Panel>

        <Panel title="Konfigurasi" kicker="Perintah backend" icon="settings">
          <div className="dcc-config-stack">
            <form className="dcc-form" onSubmit={handleSeed}>
              <h3>Muat benih</h3>
              <Field label="Jumlah benih" hint="Reset hitungan drop di backend">
                <input type="number" min={0} step={1} placeholder="Contoh: 200" value={seedLoaded} onChange={(event) => setSeedLoaded(event.target.value)} />
              </Field>
              <button className="dcc-button ghost" type="submit" disabled={!online || working !== null}>Simpan payload</button>
            </form>

            <form className="dcc-form" onSubmit={handleDropConfig}>
              <h3>Konfigurasi drop</h3>
              <p className="dcc-muted-note">Endpoint tidak memiliki GET. Nilai kosong tidak diubah; placeholder adalah default UI, bukan konfigurasi aktif backend.</p>
              <div className="dcc-form-grid cols-2">
                <Field label="Thrust">
                  <input type="number" min={0} max={100} step={1} placeholder="70" value={dropThrust} onChange={(event) => setDropThrust(event.target.value)} />
                </Field>
                <Field label="Durasi (detik)">
                  <input type="number" min={0.1} max={10} step={0.1} placeholder="1.5" value={dropDuration} onChange={(event) => setDropDuration(event.target.value)} />
                </Field>
              </div>
              <button className="dcc-button ghost" type="submit" disabled={!online || working !== null}>Simpan konfigurasi</button>
            </form>

            <form className="dcc-form" onSubmit={handleBattery}>
              <h3>Ganti baterai</h3>
              <div className="dcc-form-grid cols-2">
                <Field label="Kapasitas (mAh)">
                  <input type="number" min={1} step={1} placeholder="10000" value={batteryCapacity} onChange={(event) => setBatteryCapacity(event.target.value)} />
                </Field>
                <Field label="Cell (S)">
                  <input type="number" min={1} max={14} step={1} value={batteryCells} onChange={(event) => setBatteryCells(event.target.value)} />
                </Field>
                <Field label="Min safe (%)">
                  <input type="number" min={0} max={100} step={1} value={batteryMinSafe} onChange={(event) => setBatteryMinSafe(event.target.value)} />
                </Field>
              </div>
              <button className="dcc-button ghost" type="submit" disabled={!online || working !== null}>Simpan baterai</button>
            </form>
          </div>
        </Panel>
      </div>

      <Panel
        title="Log sesi lokal"
        kicker="Riwayat aksi dari browser ini"
        icon="message"
        action={<span className="dcc-mono-small">{log.length} entri</span>}
      >
        <DataTable
          rows={log}
          rowKey={(entry) => String(entry.id)}
          columns={[
            { key: "time", label: "Waktu", render: (entry) => entry.time },
            { key: "endpoint", label: "Endpoint", render: (entry) => <code>{entry.endpoint}</code> },
            { key: "payload", label: "Payload", render: (entry) => <code>{entry.payload}</code> },
            { key: "result", label: "Hasil", render: (entry) => entry.result },
            { key: "status", label: "Status", render: (entry) => <Badge tone={entry.status === "success" ? "online" : "danger"}>{entry.status === "success" ? "OK" : "GAGAL"}</Badge> },
          ]}
          empty="Belum ada aksi dari sesi ini."
        />
      </Panel>

      <ConfirmDialog
        open={modal === "drop"}
        title="Lakukan manual drop?"
        description="Sistem akan mencoba satu siklus drop. Hasil dicatat sebagai attempted sampai sensor memberikan konfirmasi."
        notice={<><Icon name="drop" size={15} />{seedRemaining === null ? "Sisa benih belum tersedia." : `Drop siap dikirim. Sisa benih ${seedRemaining} butir.`}</>}
        confirmLabel="Konfirmasi drop"
        busy={working === "drop"}
        onConfirm={handleDrop}
        onCancel={() => setModal(null)}
      />

      <ConfirmDialog
        open={modal === "test"}
        title="Jalankan tes thruster?"
        description={motorTest ? "Tes motor hanya boleh dilakukan saat drone disarm dan baling-baling sudah dilepas." : "Tes seeder akan menggerakkan mekanisme dropper selama durasi yang dipilih."}
        notice={<>{TEST_TARGETS.find((target) => target.value === testTarget)?.label} · {testThrust}% · {testDuration} detik</>}
        confirmLabel="Mulai tes"
        busy={working === "test"}
        onConfirm={handleTest}
        onCancel={() => setModal(null)}
      />
    </div>
  );
}
