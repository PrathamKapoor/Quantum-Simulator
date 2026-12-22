import { useEffect, useRef, useState } from "react";

type Destination = { key: string; label: string; group: string };
export function WorkspaceSearch({ destinations, navigate }: { destinations: Destination[]; navigate: (key: string) => void }) {
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(0);
  const results = destinations.filter(d => `${d.label} ${d.group}`.toLowerCase().includes(query.trim().toLowerCase()));
  const open = () => {
    if (!dialog.current?.open) {
      setQuery(""); setActive(0); dialog.current?.showModal(); input.current?.focus();
    }
  };
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else button.current?.click();
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  const go = (key: string) => { dialog.current?.close(); navigate(key); };
  return <>
    <button ref={button} className="workspace-search-trigger" onClick={open} type="button" aria-label="Search workspaces">
      <span className="search-lens" aria-hidden="true" /><span className="search-label">Find workspace</span><kbd>Ctrl K</kbd>
    </button>
    <dialog ref={dialog} className="workspace-search" aria-label="Find a workspace" onClose={() => button.current?.focus()}>
      <div className="search-top"><span className="search-lens" aria-hidden="true" />
        <input ref={input} value={query} placeholder="Search labs and experiments…" aria-label="Search labs and experiments"
          onChange={e => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={e => {
            if (!results.length) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setActive(i => (i + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
            } else if (e.key === "Enter") { e.preventDefault(); go(results[active]?.key ?? results[0].key); }
          }} />
        <button type="button" className="btn secondary small" onClick={() => dialog.current?.close()}>Close</button>
      </div>
      <div className="search-results">
        {results.length === 0 && <p>No matching workspaces.</p>}
        {results.map((d, i) => <button type="button" className={`search-result ${active === i ? "highlighted" : ""}`}
          key={d.key} onMouseEnter={() => setActive(i)} onClick={() => go(d.key)}><span>{d.label}</span><small>{d.group}</small></button>)}
      </div>
      <div className="search-footer"><span>↑ ↓ Navigate</span><span>Enter Open</span><span>Esc Close</span></div>
    </dialog>
  </>;
}
