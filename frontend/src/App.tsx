import { useEffect, useState } from "react";
import { AppProvider, useApp } from "./lib/appstate";
import { HOSTED_STATELESS } from "./lib/api";
import { WorkspaceSearch } from "./components/WorkspaceSearch";

import Dashboard from "./pages/Dashboard";
import CircuitStudio from "./pages/CircuitStudio";
import Algorithms from "./pages/Algorithms";
import NetworkStudio from "./pages/NetworkStudio";
import QecLab from "./pages/QecLab";
import Protocols from "./pages/Protocols";
import OptimizeLab from "./pages/OptimizeLab";
import Experiments from "./pages/Experiments";
import InfoTheoryLab from "./pages/InfoTheoryLab";
import HardwareLab from "./pages/HardwareLab";
import DocsPage from "./pages/DocsPage";
import BookLab from "./pages/BookLab";

const PAGES: Record<string, { label: string; component: React.ComponentType }> = {
  dashboard: { label: "Dashboard", component: Dashboard },
  circuit: { label: "Circuit Studio", component: CircuitStudio },
  algorithms: { label: "Algorithms", component: Algorithms },
  network: { label: "Network Studio", component: NetworkStudio },
  qec: { label: "Error Correction", component: QecLab },
  protocols: { label: "Cryptography", component: Protocols },
  optimize: { label: "Optimization & QML", component: OptimizeLab },
  info: { label: "Information Theory", component: InfoTheoryLab },
  hardware: { label: "Hardware Lab", component: HardwareLab },
  experiments: { label: "Experiments", component: HOSTED_STATELESS ? HostedExperiments : Experiments },
  docs: { label: "Documentation", component: DocsPage },
  book: { label: "Book Lab", component: BookLab },
};

const GROUPS = [
  { label: "Workspace", pages: ["dashboard", "circuit", "algorithms"] },
  { label: "Research labs", pages: ["network", "qec", "protocols", "optimize", "info", "hardware"] },
  { label: "Library", pages: ["experiments", "book", "docs"] },
];
const ICONS: Record<string, string> = { dashboard: "▦", circuit: "⊕", algorithms: "∿", network: "◇", qec: "⊞", protocols: "⌁", optimize: "↗", info: "◉", hardware: "▤", experiments: "⊙", book: "▧", docs: "≡" };

function HostedExperiments() {
  return <section className="panel"><h1 className="page-title">Experiments</h1><p>Saved experiments, job history and background workers require a persistent backend. The hosted circuit, algorithm, network and other simulation workspaces remain available.</p></section>;
}

function Shell() {
  const { theme, toggleTheme, backendOk } = useApp();
  const [page, setPage] = useState<string>(() => location.hash.slice(1) || "dashboard");

  useEffect(() => {
    const onHash = () => setPage(location.hash.slice(1) || "dashboard");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = (p: string) => {
    location.hash = p;
    setPage(p);
  };
  const Active = PAGES[page]?.component ?? Dashboard;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo"><span className="brand-mark" aria-hidden="true">◈</span> Quantum<span>Lab</span></div>
        <nav aria-label="Main navigation">
          {GROUPS.map(group => <div className="nav-group" key={group.label}>
            <div className="nav-group-label">{group.label}</div>
            {group.pages.map(key => <a key={key}
              className={"nav-item" + (page === key ? " active" : "")}
              href={`#${key}`} onClick={() => navigate(key)}
              aria-current={page === key ? "page" : undefined}>
              <span className="nav-icon" aria-hidden="true">{ICONS[key]}</span>{PAGES[key].label}
            </a>)}
          </div>)}
        </nav>
      </aside>
      <div className="main">
        <header className="toolbar">
          <strong style={{ fontSize: 13 }}>{PAGES[page]?.label ?? "Dashboard"}</strong>
          <span className="toolbar-context">/ {HOSTED_STATELESS ? "Hosted simulation" : "Local research"}</span>
          <div style={{ flex: 1 }} />
          <WorkspaceSearch destinations={GROUPS.flatMap(group => group.pages.map(key => ({key, label: PAGES[key].label, group: group.label})))} navigate={navigate} />
          <button className="btn secondary small" onClick={toggleTheme} aria-label="Toggle color theme">
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <span className={"badge " + (backendOk === null ? "warn" : backendOk ? "ok" : "err")}>
            {backendOk === null ? "Checking backend…" : backendOk ? "Backend connected" : "Backend offline"}
          </span>
        </header>
        <main className="workspace" id="workspace">
          {HOSTED_STATELESS && <p className="page-sub" role="note">Hosted mode: live simulations are available; saved experiments and background jobs require a persistent backend.</p>}
          <Active />
        </main>
        <footer className="statusbar">
          <span>Backend: {backendOk ? "Connected" : backendOk === false ? "Offline" : "…"}</span>
          <span>v0.1.0</span>
          <span style={{ marginLeft: "auto" }}>Quantum computing · information · networking</span>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
