import React, { Suspense, lazy, useEffect, useState } from "react";
import { Icons } from "./icons";
import { useTranslation } from "./context/LanguageContext";
import { useRouter, Link } from "./router";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { Showcase } from "./components/Showcase";
import { DemoMode, isMobileDevice } from "./components/DemoMode";
import { DevModeBadge } from "./components/DevModeBadge";
import { useDevModeShortcut } from "./hooks/useDevMode";

// Pages secondaires chargées à la demande (perf. première visite)
const Contact = lazy(() => import("./pages/Contact"));
const ProjectSheet = lazy(() => import("./pages/ProjectSheet"));
const AVChannel = lazy(() => import("./pages/AVChannel"));

const PageLoader = () => (
  <div className="simulator-loading">
    <div className="page-loader-spinner" />
  </div>
);

const LANG_FLAGS = { fr: "🇫🇷", en: "🇬🇧", de: "🇩🇪" };

const readHashRoute = () => window.location.hash.replace(/^#\/?/, "");

function App() {
  const route = useRouter();
  const { lang, changeLanguage, supportedLangs } = useTranslation();
  const [hashRoute, setHashRoute] = useState(readHashRoute);
  useDevModeShortcut();

  // Mode démo mobile (#demo, #demo/<projectId>) — indépendant du routeur
  // History API pour rester compatible avec tous les rewrites Vercel.
  useEffect(() => {
    const onHashChange = () => setHashRoute(readHashRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Mobile visitors always use the touch catalogue/player, including deep links
  // and the legacy #site escape. Choose this before rendering any desktop shell.
  const mobileVisitor = isMobileDevice();
  const isDemoRoute = hashRoute === "demo" || hashRoute.startsWith("demo/");
  const mobileProjectRoute = mobileVisitor && route.page === "showcase" && route.projectId === "appartement-crans"
    ? "demo/appartement-crans"
    : "demo";
  // The film channel is a public page on every device, including direct mobile links.
  if (route.page === "av-channel") {
    return <Suspense fallback={<PageLoader />}><AVChannel /></Suspense>;
  }
  if (mobileVisitor || isDemoRoute) {
    return (
      <DemoMode
        route={isDemoRoute ? hashRoute : mobileProjectRoute}
        onNavigate={(r) => {
          window.location.hash = `#${r || "demo"}`;
        }}
      />
    );
  }

  // Fiche projet imprimable : page autonome, sans navigation.
  if (route.page === "sheet") {
    return (
      <Suspense fallback={<PageLoader />}>
        <ProjectSheet projectId={route.projectId} />
      </Suspense>
    );
  }

  return (
    <React.Fragment>
      <DevModeBadge />
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Workspace Area */}
      <div className="app-workspace-view">
        {/* Global Language Selector */}
        <div className="global-lang-selector">
          <Icons.Globe size={16} style={{ opacity: 0.8 }} />
          <select
            value={lang}
            onChange={(e) => changeLanguage(e.target.value)}
            className="global-lang-select"
            aria-label="Langue"
          >
            {supportedLangs.map((l) => (
              <option key={l} value={l}>
                {l.toUpperCase()} {LANG_FLAGS[l] || ""}
              </option>
            ))}
          </select>
        </div>

        {/* Page Switcher */}
        {route.page === "dashboard" ? (
          <Dashboard />
        ) : route.page === "showcase" ? (
          <Showcase
            sectorId={route.sectorId}
            projectId={route.projectId}
            device={route.device}
          />
        ) : route.page === "contact" ? (
          <Suspense fallback={<PageLoader />}>
            <Contact />
          </Suspense>
        ) : (
          <div className="notfound-page fade-in">
            <h1>404</h1>
            <p>Page introuvable / Page not found</p>
            <Link to="/" className="btn btn-primary">
              <Icons.Home size={16} />
              <span>Accueil</span>
            </Link>
          </div>
        )}
      </div>
    </React.Fragment>
  );
}

export default App;
