import React, { Suspense, useState, useEffect } from "react";
import { Icons } from "../icons";
import { useTranslation } from "../context/LanguageContext";
import { Link } from "../router";
import { projects, sectors, getProjectName } from "../data/showcaseProjects";
import "../demo.css";

import { getSimulator } from "./simulatorRegistry";
import { supportsDemoDevice } from "./demoCapabilities";

const SimulatorFallback = () => (
  <div className="simulator-loading">
    <div className="page-loader-spinner" />
  </div>
);

// Détection du véritable appareil sur lequel tourne la démo.
export const detectDeviceType = () => {
  const ua = navigator.userAgent || "";
  // Les iPad récents s'annoncent comme MacIntel avec support tactile
  const isIPad =
    /iPad/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIPad) return "tablet";
  if (/iPhone|iPod/.test(ua)) return "phone";
  if (/Android/.test(ua)) {
    return /Mobile/.test(ua) ? "phone" : "tablet";
  }
  // Repli sur la taille du viewport (plus petit côté)
  const smallest = Math.min(window.innerWidth, window.innerHeight);
  return smallest < 500 ? "phone" : "tablet";
};

export const isMobileDevice = () => {
  const ua = navigator.userAgent || "";
  return (
    /iPhone|iPod|iPad|Android/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
};

const renderIcon = (iconName, size = 16, className = "") => {
  const IconComp = Icons[iconName] || Icons.HelpCircle;
  return <IconComp size={size} className={className} />;
};

/* ------------------------------------------------------------------ */
/* Lecteur plein écran : une interface, plein cadre, sur le vrai      */
/* appareil (aucun boîtier simulé).                                   */
/* ------------------------------------------------------------------ */
const DemoPlayer = ({ project, deviceType, onBack }) => {
  const { lang, t } = useTranslation();

  // GUI téléphone : portrait uniquement. Verrou d'orientation quand le système
  // l'accorde (PWA installée, Android) ; sinon un écran demande de tourner l'appareil.
  useEffect(() => {
    if (deviceType !== "phone") return undefined;
    const orientation = window.screen?.orientation;
    if (orientation?.lock) orientation.lock("portrait").catch(() => {});
    return () => { try { orientation?.unlock?.(); } catch { /* ignore */ } };
  }, [deviceType]);

  const Simulator = getSimulator(project);

  const embedSrc =
    project.embedByViewport?.[deviceType] ||
    (deviceType === "phone" && project.embedPhoneUrl ? project.embedPhoneUrl : project.embedUrl);

  return (
    <div className="demo-player">
      {/* Seul bouton de retour : rond, en haut à gauche, par-dessus la GUI qui garde toute la hauteur. */}
      <button className="demo-ctrl-btn demo-back-btn" onClick={onBack} aria-label={t("demo_back")}>
        {renderIcon("ChevronLeft", 20)}
      </button>

      {deviceType === "phone" && (
        <div className="demo-rotate-lock" role="alert">
          {renderIcon("Smartphone", 44, "demo-rotate-icon")}
          <p>{t("demo_rotate")}</p>
        </div>
      )}

      <div className="demo-player-screen">
        {Simulator ? (
          <Suspense fallback={<SimulatorFallback />}>
            <Simulator deviceType={deviceType} />
          </Suspense>
        ) : embedSrc ? (
          <iframe
            src={embedSrc}
            title={getProjectName(project, lang)}
            className="demo-player-iframe"
            sandbox="allow-scripts allow-same-origin"
          />
        ) : null}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Launcher : liste tactile de toutes les interfaces                   */
/* ------------------------------------------------------------------ */
const DemoLauncher = ({ deviceType, onOpenProject }) => {
  const { t, lang, changeLanguage, supportedLangs } = useTranslation();
  const [selectedSector, setSelectedSector] = useState("all");
  const [isStandalone] = useState(
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
  );

  const sectorName = (sectorId) => t(`sector_${sectorId}_name`);

  return (
    <div className="demo-launcher">
      <header className="demo-launcher-header">
        <div className="demo-header-brand">
          <img
            src="/assets/logo-frequence-tv-5LGUrtbd.png"
            alt="Frequence TV"
            className="demo-brand-logo"
          />
          <div className="demo-brand-text">
            <h1>{t("demo_title")}</h1>
            <p>{t("demo_subtitle")}</p>
          </div>
        </div>
        <div className="demo-header-actions">
          <select
            value={lang}
            onChange={(e) => changeLanguage(e.target.value)}
            className="demo-lang-select"
            aria-label="Langue"
          >
            {supportedLangs.map((l) => (
              <option key={l} value={l}>
                {l.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </header>

      <Link to="/av-channel" className="demo-channel-link">
        {renderIcon("Film", 22)}
        <span><strong>AV Channel</strong><small>{lang === "en" ? "Films and behind the scenes" : lang === "de" ? "Filme und Einblicke" : "Les films et les coulisses"}</small></span>
        {renderIcon("ChevronRight", 20)}
      </Link>

      <label className="demo-sector-filter">
        <span>{t("nav_sectors")}</span>
        <select value={selectedSector} onChange={(e) => setSelectedSector(e.target.value)} aria-label={t("nav_sectors")}>
          <option value="all">{t("demo_all_sectors")}</option>
          {sectors.map((sector) => <option key={sector.id} value={sector.id}>{sectorName(sector.id)}</option>)}
        </select>
      </label>

      {!isStandalone && (
        <div className="demo-install-hint">
          {renderIcon("Share2", 18, "hint-icon")}
          <span>{t("demo_install_hint")}</span>
        </div>
      )}

      <main className="demo-project-grid">
        {projects.filter(proj => supportsDemoDevice(proj, deviceType) && (selectedSector === "all" || proj.sectors.includes(selectedSector))).map((proj) => (
          <button
            key={proj.id}
            className="demo-project-card"
            onClick={() => onOpenProject(proj.id)}
          >
            <div className="demo-card-thumb-wrap">
              <img
                src={proj.thumbnailUrl}
                alt={getProjectName(proj, lang)}
                className="demo-card-thumb"
                loading="lazy"
              />
              <span className="demo-card-badge">
                {proj.isInteractive
                  ? t("demo_badge_interactive")
                  : t("demo_badge_ch5")}
              </span>
            </div>
            <div className="demo-card-body">
              <span className="demo-card-name">{getProjectName(proj, lang)}</span>
              <span className="demo-card-sectors">
                {proj.sectors
                  .map((sId) => sectorName(sId))
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            <div className="demo-card-open">{renderIcon("Play", 16)}</div>
          </button>
        ))}
      </main>

      <footer className="demo-launcher-footer">
        <span className="demo-footer-credit">
          Crestron CH5 · HTML5 / CSS / JS — Frequence TV
        </span>
      </footer>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Racine du mode démo : lit la route hash                             */
/* ------------------------------------------------------------------ */
export const DemoMode = ({ route, onNavigate }) => {
  const [deviceType, setDeviceType] = useState(detectDeviceType);

  // Resynchronisation à la rotation / au redimensionnement (hors iOS/Android
  // où la détection par user-agent est stable)
  useEffect(() => {
    const onResize = () =>
      setDeviceType((prev) => {
        const ua = navigator.userAgent || "";
        if (/iPhone|iPod|iPad|Android/.test(ua) ||
            (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return prev;
        const smallest = Math.min(window.innerWidth, window.innerHeight);
        return smallest < 500 ? "phone" : "tablet";
      });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const projectId = route.startsWith("demo/") ? route.slice(5) : null;
  const project = projectId ? projects.find((p) => p.id === projectId) : null;

  if (projectId && !supportsDemoDevice(project, deviceType)) {
    return <DemoUnavailable project={project} onBack={() => onNavigate("demo")} />;
  }

  if (project) {
    return (
      <DemoPlayer
        project={project}
        deviceType={deviceType}
        onBack={() => onNavigate("demo")}
      />
    );
  }

  return (
    <DemoLauncher
      deviceType={deviceType}
      onOpenProject={(id) => onNavigate(`demo/${id}`)}
    />
  );
};

const DemoUnavailable = ({ project, onBack }) => {
  const { t, lang } = useTranslation();
  return (
    <main className="demo-launcher demo-unavailable">
      <h1>{project ? getProjectName(project, lang) : t("demo_unknown")}</h1>
      <p>{t(project ? "demo_unsupported" : "demo_unknown_hint")}</p>
      <button className="demo-unavailable-action" onClick={onBack}>{t("demo_back")}</button>
    </main>
  );
};
