import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export type Tone = "online" | "warning" | "danger" | "unknown" | "info" | "accent";

export function Badge({ tone = "unknown", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`dcc-badge ${tone}`}><i />{children}</span>;
}

export function Panel({
  title,
  kicker,
  action,
  icon,
  children,
  className = "",
}: {
  title: string;
  kicker?: string;
  action?: ReactNode;
  icon?: IconName;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`dcc-panel ${className}`.trim()}>
      <header className="dcc-panel-head">
        <div className="dcc-panel-title">
          {icon && <span className="dcc-icon-box"><Icon name={icon} size={16} /></span>}
          <div>
            {kicker && <span className="dcc-kicker">{kicker}</span>}
            <h2>{title}</h2>
          </div>
        </div>
        {action && <div className="dcc-panel-action">{action}</div>}
      </header>
      <div className="dcc-panel-body">{children}</div>
    </section>
  );
}

export function Metric({
  label,
  value,
  unit,
  hint,
  source,
  tone,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  source?: string;
  tone?: Tone;
}) {
  return (
    <div className="dcc-metric">
      <span className="dcc-metric-label">{label}</span>
      <strong className={`dcc-metric-value ${tone ?? ""}`.trim()}>
        {value}
        {unit && <small>{unit}</small>}
      </strong>
      {hint && <span className="dcc-metric-hint">{hint}</span>}
      {source && <SourceLabel source={source} />}
    </div>
  );
}

export function SourceLabel({ source }: { source: string }) {
  return <span className="dcc-source">Sumber: {source}</span>;
}

export type StateKind = "loading" | "empty" | "error" | "stale" | "offline" | "partial";

export function StateView({
  kind,
  title,
  detail,
  action,
}: {
  kind: StateKind;
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  const icon: IconName = kind === "loading" ? "refresh" : kind === "error" || kind === "offline" ? "alert" : "warning";
  return (
    <div className={`dcc-state ${kind}`}>
      <span className="dcc-state-icon"><Icon name={icon} size={18} /></span>
      <div>
        <strong>{title}</strong>
        {detail && <p>{detail}</p>}
      </div>
      {action && <div className="dcc-state-action">{action}</div>}
    </div>
  );
}

export type Column<T> = {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  align?: "left" | "right";
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  empty?: ReactNode;
}) {
  if (!rows.length) {
    return <div className="dcc-table-empty">{empty ?? "Belum ada data."}</div>;
  }

  return (
    <div className="dcc-table-wrap">
      <table className="dcc-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={column.align === "right" ? "right" : ""}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey(row, index)}>
              {columns.map((column) => (
                <td key={column.key} className={column.align === "right" ? "right" : ""}>{column.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function InlineNotice({
  tone = "info",
  children,
}: {
  tone?: "info" | "warning" | "danger" | "success";
  children: ReactNode;
}) {
  return <div className={`dcc-notice ${tone}`}><Icon name={tone === "danger" || tone === "warning" ? "warning" : "check"} size={15} />{children}</div>;
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="dcc-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Tabs({
  items,
  active,
  onChange,
}: {
  items: Array<{ id: string; label: string; count?: number }>;
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="dcc-tabs">
      {items.map((item) => (
        <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => onChange(item.id)}>
          {item.label}
          {item.count !== undefined && <span>{item.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function DetailDrawer({
  open,
  title,
  kicker,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  kicker?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="dcc-drawer-backdrop" onClick={onClose}>
      <aside className="dcc-drawer" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <header className="dcc-drawer-head">
          <div>
            {kicker && <span className="dcc-kicker">{kicker}</span>}
            <h2>{title}</h2>
          </div>
          <button className="dcc-icon-button" onClick={onClose} aria-label="Tutup detail">
            <Icon name="close" size={17} />
          </button>
        </header>
        <div className="dcc-drawer-body">{children}</div>
      </aside>
    </div>
  );
}
