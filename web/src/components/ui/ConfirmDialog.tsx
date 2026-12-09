import { useEffect, type ReactNode } from "react";
import { Icon } from "./Icon";

export function ConfirmDialog({
  open,
  title,
  description,
  notice,
  confirmLabel,
  tone = "accent",
  busy,
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  notice?: ReactNode;
  confirmLabel: string;
  tone?: "accent" | "danger";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="dcc-modal-backdrop" role="dialog" aria-modal="true">
      <div className="dcc-modal">
        <button className="dcc-modal-close" onClick={onCancel} aria-label="Tutup" disabled={busy}>
          <Icon name="close" size={18} />
        </button>
        <span className={`dcc-modal-icon ${tone}`}>
          <Icon name={tone === "danger" ? "stop" : "drop"} size={21} />
        </span>
        <span className="dcc-kicker">Konfirmasi tindakan</span>
        <h2>{title}</h2>
        <p>{description}</p>
        {notice && <div className="dcc-modal-notice">{notice}</div>}
        {children}
        <div className="dcc-modal-actions">
          <button className="dcc-button ghost" onClick={onCancel} disabled={busy}>Batalkan</button>
          <button className={`dcc-button ${tone}`} onClick={onConfirm} disabled={busy}>
            {busy ? "Mengirim..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
