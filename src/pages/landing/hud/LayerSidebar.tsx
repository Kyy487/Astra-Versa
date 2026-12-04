import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { LandingModeCopy } from "../../../i18n/types";
import { COMMAND_MODES } from "../../../data/radialMenu";
import type { CommandMode } from "../../../data/radialMenu";
import { Icon } from "./icons";

type LayerSidebarProps = {
  activeMode: CommandMode;
  modes: LandingModeCopy[];
  label: string;
  openLabel: string;
  closeLabel: string;
  onSelect: (mode: CommandMode) => void;
};

export function LayerSidebar({
  activeMode,
  modes,
  label,
  openLabel,
  closeLabel,
  onSelect,
}: LayerSidebarProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);
  const activeItem = COMMAND_MODES.find((item) => item.id === activeMode) ?? COMMAND_MODES[0];
  const total = COMMAND_MODES.length;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <nav ref={rootRef} className={`lp3d-radial-menu${open ? " is-open" : ""}`} aria-label={label}>
      <button
        type="button"
        className={`lp3d-radial-trigger${open ? " is-open" : ""}`}
        aria-label={open ? closeLabel : openLabel}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name={activeItem.icon} size={18} />
      </button>

      <div className="lp3d-radial-items" aria-hidden={!open}>
        {COMMAND_MODES.map((item, index) => {
          const start = Math.PI / 12;
          const end = Math.PI / 2 - Math.PI / 18;
          const angle = start + (index / Math.max(1, total - 1)) * (end - start);
          const radius = 104;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          const modeLabel = modes[index]?.label ?? item.id;
          const style = {
            "--radial-x": `${x.toFixed(1)}px`,
            "--radial-y": `${y.toFixed(1)}px`,
            "--radial-delay": `${index * 35}ms`,
          } as CSSProperties;

          return (
            <button
              key={item.id}
              type="button"
              className={`lp3d-radial-item${activeMode === item.id ? " active" : ""}`}
              style={style}
              aria-current={activeMode === item.id ? "true" : undefined}
              aria-label={modeLabel}
              title={modeLabel}
              tabIndex={open ? 0 : -1}
              onClick={() => {
                onSelect(item.id);
                setOpen(false);
              }}
            >
              <span className="lp3d-radial-item-icon">
                <Icon name={item.icon} size={16} />
              </span>
              <span className="lp3d-radial-item-label">{modeLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
