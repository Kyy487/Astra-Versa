import { useEffect, useRef, useState } from "react";
import { COMMAND_MODES } from "../../../data/radialMenu";
import type { CommandMode } from "../../../data/radialMenu";
import { CONTACT_CONTENT } from "../../../data/contactContent";
import type { LandingDictionary, LandingLanguage } from "../../../i18n/types";
import type { LandingTheme } from "../scene/theme";
import type { WorkerData } from "../scene/shared/workersData";
import { Icon, type IconName } from "./icons";
import { LanguageSwitch } from "./LanguageSwitch";
import { CameraZoomControls } from "./CameraZoomControls";

type CommandHudProps = {
  activeMode: CommandMode;
  workers: WorkerData[];
  selectedWorker: WorkerData | null;
  copy: LandingDictionary["scene"];
  language: LandingLanguage;
  languageLabel: string;
  theme: LandingTheme;
  onLanguageChange: (language: LandingLanguage) => void;
  onThemeChange: (theme: LandingTheme) => void;
  onClearWorker: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onCameraReset: () => void;
};

const THEME_OPTIONS: { id: LandingTheme; icon: IconName; labelKey: "themeDay" | "themeSunset" | "themeNight" }[] = [
  { id: "day", icon: "day", labelKey: "themeDay" },
  { id: "sunset", icon: "sunset", labelKey: "themeSunset" },
  { id: "night", icon: "night", labelKey: "themeNight" },
];

export function CommandHud({
  activeMode,
  workers,
  selectedWorker,
  copy,
  language,
  languageLabel,
  theme,
  onLanguageChange,
  onThemeChange,
  onClearWorker,
  onZoomIn,
  onZoomOut,
  onCameraReset,
}: CommandHudProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [assetListOpen, setAssetListOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);

  const activeIndex = Math.max(0, COMMAND_MODES.findIndex((item) => item.id === activeMode));
  const active = copy.modes[activeIndex] ?? copy.modes[0];

  useEffect(() => {
    if (!themeMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!themeMenuRef.current?.contains(event.target as Node)) setThemeMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setThemeMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [themeMenuOpen]);

  return (
    <>
      <div className="lp3d-topbar">
        <div className="lp3d-brand-card" data-testid="lp3d-brand">
          <img src="/logo.png" alt="" width={30} height={30} />
          <span>
            <b>{copy.brand.name}</b>
            {copy.brand.tagline ? <small>{copy.brand.tagline}</small> : null}
          </span>
        </div>
        <div className="lp3d-topbar-actions">
          <div className="lp3d-theme-menu" ref={themeMenuRef}>
            <button
              type="button"
              className="lp3d-theme-trigger"
              aria-label={copy.hud.themeLabel}
              aria-haspopup="menu"
              aria-expanded={themeMenuOpen}
              onClick={() => setThemeMenuOpen((open) => !open)}
            >
              <Icon name={THEME_OPTIONS.find((item) => item.id === theme)?.icon ?? "day"} size={16} />
            </button>
            {themeMenuOpen && (
              <div className="lp3d-theme-popover" role="menu" aria-label={copy.hud.themeLabel}>
                {THEME_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={theme === option.id}
                    className={theme === option.id ? "active" : ""}
                    onClick={() => {
                      onThemeChange(option.id);
                      setThemeMenuOpen(false);
                    }}
                  >
                    <Icon name={option.icon} size={15} />
                    <span>{copy.hud[option.labelKey]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            className="lp3d-dashboard-link"
            aria-label={copy.dashboard.openLabel}
            onClick={() => { window.location.hash = "/dashboard"; }}
          >
            <span className="lp3d-dashboard-link-dot" aria-hidden="true" />
            <span>{copy.dashboard.label}</span>
          </button>
          <LanguageSwitch language={language} label={languageLabel} onChange={onLanguageChange} />
        </div>
      </div>

      {activeMode !== "contact" && (
        <>
          <button
            type="button"
            className={`lp3d-info-fab${infoOpen ? " is-open" : ""}`}
            aria-label={infoOpen ? copy.hud.hideInfo : copy.hud.showInfo}
            aria-expanded={infoOpen}
            aria-controls="lp3d-mode-info"
            onClick={() => setInfoOpen((open) => !open)}
            title={active.label}
          >
            <Icon name="info" size={18} />
          </button>
          {infoOpen && (
            <section className="lp3d-info-popover" id="lp3d-mode-info" aria-live="polite">
              <div className="lp3d-info-popover-head">
                <span className="lp3d-eyebrow">{active.eyebrow}</span>
                <button type="button" className="lp3d-info-close" aria-label={copy.hud.hideInfo} onClick={() => setInfoOpen(false)}>
                  <Icon name="close" size={14} />
                </button>
              </div>
              <h1 data-testid="lp3d-title">{active.title}</h1>
              <p className="lp3d-hero-desc">{active.description}</p>
              <div className="lp3d-hero-tags">
                {copy.projectTags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </section>
          )}
        </>
      )}

      {activeMode === "contact" && (
        <section className="lp3d-mode-panel lp3d-contact-panel lp3d-contact-panel--top" aria-label={copy.contact.label}>
          <header className="lp3d-panel-head lp3d-panel-head--row">
            <span>{copy.contact.eyebrow}</span>
            <button
              type="button"
              className="lp3d-contact-info-btn"
              aria-label={infoOpen ? copy.hud.hideInfo : copy.hud.showInfo}
              aria-expanded={infoOpen}
              onClick={() => setInfoOpen((open) => !open)}
            >
              <Icon name="info" size={15} />
            </button>
          </header>
          {infoOpen && (
            <>
              <a className="lp3d-contact-wa" href={CONTACT_CONTENT.whatsappUrl} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" size={14} />
                <span>{copy.contact.ctaWhatsapp}</span>
              </a>
              <div className="lp3d-contact-grid">
                <a className="lp3d-contact-card" href={CONTACT_CONTENT.instagramUrl} target="_blank" rel="noreferrer">
                  <span className="lp3d-contact-card-icon"><Icon name="instagram" size={14} /></span>
                  <span className="lp3d-contact-card-label">{copy.contact.links.instagram}</span>
                </a>
                <a className="lp3d-contact-card" href={CONTACT_CONTENT.websiteUrl} target="_blank" rel="noreferrer">
                  <span className="lp3d-contact-card-icon"><Icon name="globe" size={14} /></span>
                  <span className="lp3d-contact-card-label">{copy.contact.links.website}</span>
                </a>
                <a className="lp3d-contact-card" href={CONTACT_CONTENT.githubUrl} target="_blank" rel="noreferrer">
                  <span className="lp3d-contact-card-icon"><Icon name="github" size={14} /></span>
                  <span className="lp3d-contact-card-label">{copy.contact.links.github}</span>
                </a>
                <a className="lp3d-contact-card" href={`mailto:${CONTACT_CONTENT.email}`}>
                  <span className="lp3d-contact-card-icon"><Icon name="mail" size={14} /></span>
                  <span className="lp3d-contact-card-label">{copy.contact.links.email}</span>
                </a>
              </div>
              <div className="lp3d-contact-location">
                <span className="lp3d-contact-location-icon"><Icon name="mapPin" size={13} /></span>
                <p className="lp3d-contact-address">{copy.contact.address}</p>
              </div>
            </>
          )}
        </section>
      )}

      <div className="lp3d-bottom-dock">
        {activeMode === "assets" && (
          <section className="lp3d-mode-panel" aria-label={copy.assets.label}>
            <div className="lp3d-panel-head">
              <span>{copy.assets.label}</span>
              <b>{workers.length} {copy.assets.detectedSuffix}</b>
            </div>
            {selectedWorker && (
              <div className="lp3d-asset-selected">
                <i />
                <span><b>{selectedWorker.name}</b><small>{selectedWorker.task}</small></span>
              </div>
            )}
            <button type="button" className="lp3d-panel-toggle" aria-expanded={assetListOpen} onClick={() => setAssetListOpen((open) => !open)}>
              {assetListOpen ? copy.hud.hideList : copy.hud.showList}
            </button>
            {assetListOpen && (
              <ul className="lp3d-asset-list">
                {workers.map((worker) => (
                  <li key={worker.id}><i /><span><b>{worker.name}</b><small>{worker.task}</small></span></li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      {activeMode !== "assets" && activeMode !== "contact" && (
        <CameraZoomControls
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onReset={onCameraReset}
          copy={copy.hud}
        />
      )}

      {selectedWorker && (
        <aside className="lp3d-worker-card" role="status">
          <button type="button" aria-label={copy.worker.closeLabel} onClick={onClearWorker}>
            <Icon name="close" size={14} />
          </button>
          <small>{copy.worker.selectedLabel}</small>
          <h2>{selectedWorker.name}</h2>
          <p className="lp3d-worker-role">{selectedWorker.role}</p>
          <p>{selectedWorker.description}</p>
        </aside>
      )}
    </>
  );
}


