import { useEffect, useState } from "react";
import { post, emptyCircuit } from "../lib/api";
import type { ExecutedCircuit } from "../lib/api";
import { BarChart } from "../lib/charts";
import DistributedPanel from "../components/DistributedPanel";

const GATES: Record<string, { arity: number; params: string[] }> = {
  H: { arity: 1, params: [] },
  X: { arity: 1, params: [] },
  Y: { arity: 1, params: [] },
  Z: { arity: 1, params: [] },
  S: { arity: 1, params: [] },
  T: { arity: 1, params: [] },
  SDG: { arity: 1, params: [] },
  TDG: { arity: 1, params: [] },
  RX: { arity: 1, params: ["theta"] },
  RY: { arity: 1, params: ["theta"] },
  RZ: { arity: 1, params: ["theta"] },
  CX: { arity: 2, params: [] },
  CZ: { arity: 2, params: [] },
  SWAP: { arity: 2, params: [] },
  CCX: { arity: 3, params: [] },
  CSWAP: { arity: 3, params: [] },
};

interface PlacedGate {
  id: number;
  gate: string;
  qubits: number[];
  params: number[];
}

export default function CircuitStudio() {
  const [nQubits, setNQubits] = useState(3);
  const [selectedGate, setSelectedGate] = useState("H");
  const [placed, setPlaced] = useState<PlacedGate[]>([
    { id: 1, gate: "H", qubits: [0], params: [] },
    { id: 2, gate: "CX", qubits: [0, 1], params: [] },
  ]);
  const [nextId, setNextId] = useState(3);
  const [target, setTarget] = useState(-1);
  const [third, setThird] = useState(-1);
  const [mode, setMode] = useState<"statevector" | "density_matrix">("statevector");
  const [noise, setNoise] = useState(0);
  const [runSignature, setRunSignature] = useState("");
  const [shots, setShots] = useState(1024);
  const [seed, setSeed] = useState(42);
  const [result, setResult] = useState<ExecutedCircuit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  const gateInfo = GATES[selectedGate];

  const signature = JSON.stringify([nQubits, placed, shots, seed, mode, noise]);
  const placeAt = (qubit: number) => {
    const operands = [qubit];
    if (gateInfo.arity >= 2) operands.push(target === -1 ? qubit + 1 : target);
    if (gateInfo.arity === 3) operands.push(third === -1 ? qubit + 2 : third);
    if (new Set(operands).size !== operands.length || operands.some(q => q < 0 || q >= nQubits)) {
      setError("Choose distinct, in-range gate operands.");
      return;
    }
    setError(null);
    setPlaced(g => [...g, { id: nextId, gate: selectedGate, qubits: operands, params: gateInfo.params.map(() => Math.PI / 4) }]);
    setNextId(i => i + 1);
  };

  const loadPreset = (name: string) => {
    const gates: PlacedGate[] = name === "bell" ? [
      { id: 1, gate: "H", qubits: [0], params: [] }, { id: 2, gate: "CX", qubits: [0, 1], params: [] },
    ] : name === "ghz" ? [
      { id: 1, gate: "H", qubits: [0], params: [] }, { id: 2, gate: "CX", qubits: [0, 1], params: [] },
      { id: 3, gate: "CX", qubits: [1, 2], params: [] },
    ] : [{ id: 1, gate: "H", qubits: [0], params: [] }, { id: 2, gate: "S", qubits: [0], params: [] }];
    setNQubits(name === "bell" ? 2 : name === "ghz" ? 3 : 1);
    setPlaced(gates); setNextId(gates.length + 1); setTarget(-1); setThird(-1); setError(null);
  };

  const removeGate = (id: number) => setPlaced((g) => g.filter((x) => x.id !== id));

  const updateParam = (gateId: number, idx: number, value: number) => {
    setPlaced((gs) =>
      gs.map((g) =>
        g.id === gateId ? { ...g, params: g.params.map((p, i) => (i === idx ? value : p)) } : g
      )
    );
  };

  const buildDocument = (measure = true) => {
    const c = emptyCircuit(nQubits, nQubits, "studio-circuit");
    for (const g of placed) {
      c.operations.push({
        kind: "gate",
        gate: g.gate.toUpperCase(),
        params: g.params,
        qubits: g.qubits,
        clbits: [],
        condition: null,
      });
    }
    // final measurement of all qubits
    if (measure) c.operations.push({
      kind: "measure",
      qubits: Array.from({ length: nQubits }, (_, i) => i),
      clbits: Array.from({ length: nQubits }, (_, i) => i),
    });
    return c;
  };

  const execute = async () => {
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      // Density mode samples the diagonal of the unmeasured density matrix.
      // A terminal measurement would collapse it to one trajectory before sampling.
      const circuit = buildDocument(mode === "statevector");
      const res = await post<ExecutedCircuit>("/api/circuits/execute", {
        circuit,
        shots,
        seed,
        mode,
        ...(mode === "density_matrix" && noise > 0 ? { noise_config: {
          default_gate_error: { type: "depolarizing", probability: noise },
        }} : {}),
      });
      setResult(res);
      setRunSignature(signature);
    } catch (e: any) {
      setError(e.message + (e.suggestion ? `\nTry: ${e.suggestion}` : ""));
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    // keep placed gates within bounds when shrinking qubit count
    setPlaced((gs) => gs.filter((g) => g.qubits.every((q) => q < nQubits)));
  }, [nQubits]);

  return (
    <div>
      <h1 className="page-title">Circuit Studio</h1>
      <p className="page-sub">
        Build circuits on the shared simulation engine. Select a gate from the palette,
        click a qubit row to append an operation. Choose explicit operands for controlled gates.
      </p>

      <div className="panel">
        <div className="studio-heading"><h3>Gate palette</h3><div className="row">
          <button className="btn secondary small" onClick={() => loadPreset("bell")}>Bell pair</button>
          <button className="btn secondary small" onClick={() => loadPreset("ghz")}>GHZ</button>
          <button className="btn secondary small" onClick={() => loadPreset("phase")}>Phase qubit</button>
        </div></div>
        <div className="gate-palette">
          {Object.entries(GATES).map(([name]) => (
            <button
              key={name}
              className={"palette-gate" + (selectedGate === name ? " selected" : "")}
              onClick={() => setSelectedGate(name)}
              title={`Place ${name}`}
            >
              {name}
            </button>
          ))}
          <button className="btn secondary small" disabled={!placed.length} onClick={() => setPlaced(gs => gs.slice(0, -1))}>Undo last</button>
          <button className="btn secondary small" onClick={() => setPlaced([])} style={{ marginLeft: 8 }}>
            Clear all
          </button>
        </div>

        <div style={{ marginTop: 14 }} className="circuit-editor">
          <div className="row" style={{ marginBottom: 10 }}>
            <label className="field">Qubits
              <input type="number" min={1} max={12} value={nQubits}
                     onChange={(e) => setNQubits(Math.max(1, Math.min(12, +e.target.value || 1)))} />
            </label>
            {gateInfo.arity >= 2 && <label className="field">Second operand
              <select value={target} onChange={e => setTarget(+e.target.value)}>
                <option value={-1}>Next qubit</option>{Array.from({length: nQubits}, (_, q) => <option key={q} value={q}>q{q}</option>)}
              </select></label>}
            {gateInfo.arity === 3 && <label className="field">Third operand
              <select value={third} onChange={e => setThird(+e.target.value)}>
                <option value={-1}>Two qubits ahead</option>{Array.from({length: nQubits}, (_, q) => <option key={q} value={q}>q{q}</option>)}
              </select></label>}
            <span style={{ color: "var(--text-dim)", fontSize: 12 }}>
              Click a cell to place <b>{selectedGate}</b>. Click a placed gate to delete it.
            </span>
          </div>
          {Array.from({ length: nQubits }, (_, q) => (
            <div className="qubit-row" key={q}>
              <span className="qubit-label">|q{q}⟩</span>
              <div className="wire-start" aria-hidden="true">|0⟩</div>
              {placed.map(g => g.qubits.includes(q) ? (
                <button key={g.id} className="gate-cell filled" onClick={() => removeGate(g.id)}
                  aria-label={`Remove ${g.gate} operation ${g.id} on qubit ${q}`} title="Click to remove operation">
                  {g.gate}{g.qubits.length > 1 && <sub>{g.qubits.indexOf(q) + 1}</sub>}
                </button>
              ) : <span className="gate-placeholder" key={g.id} aria-hidden="true" />)}
              <button className="gate-cell add-gate" onClick={() => placeAt(q)}
                aria-label={`place ${selectedGate} on qubit ${q}`}>+</button>
            </div>
          ))}
        </div>

        {placed.filter((g) => g.params.length > 0).length > 0 && (
          <div className="row" style={{ marginTop: 10 }}>
            {placed.filter((g) => g.params.length > 0).map((g) => (
              <label className="field" key={g.id}>
                θ for {g.gate}{g.qubits[0]} (rad)
                <input type="number" step={0.05} value={g.params[0]}
                       onChange={(e) => updateParam(g.id, 0, +e.target.value)} />
              </label>
            ))}
          </div>
        )}

        <div className="row" style={{ marginTop: 14 }}>
          <label className="field">Simulation mode
            <select value={mode} onChange={e => setMode(e.target.value as typeof mode)}>
              <option value="statevector">Statevector · ideal</option>
              <option value="density_matrix">Density matrix</option>
            </select></label>
          {mode === "density_matrix" && <label className="field">Depolarizing probability
            <input type="number" min={0} max={1} step={0.01} value={noise} onChange={e => setNoise(Math.max(0, Math.min(1, +e.target.value || 0)))} />
          </label>}
          <label className="field">Shots
            <input type="number" min={1} max={10000000} value={shots}
                   onChange={(e) => setShots(Math.min(10000000, Math.max(1, Math.floor(+e.target.value || 1))))} />
          </label>
          <label className="field">Seed
            <input type="number" value={seed} onChange={(e) => setSeed(+e.target.value || 0)} />
          </label>
          <button className="btn" disabled={running} onClick={execute}>
            {running ? "Running…" : "Run circuit"}
          </button>
          <button className="btn secondary" onClick={() => {
            const url = URL.createObjectURL(new Blob([JSON.stringify(buildDocument(), null, 2)], { type: "application/json" }));
            const a = document.createElement("a"); a.href = url; a.download = "quantumlab-circuit.json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}>Export circuit</button>
        </div>
        <p className="note-list">{mode === "density_matrix" ? "Samples the unmeasured density matrix diagonal; depolarizing noise applies after each gate." : "Samples terminal measurements; ideal pre-measurement amplitudes are shown below."}</p>
      </div>

      {error && <div className="error-box">{error}</div>}

      {result && signature !== runSignature && <p role="status" className="note-list">Circuit or settings changed. Run again to refresh results.</p>}
      {result && signature === runSignature && (
        <div className="grid2">
          <div className="panel">
            <h3>Measurement distribution</h3>
            <BarChart entries={Object.entries(result.counts)} title="Counts per outcome" />
            <table className="data-table" style={{ marginTop: 8 }}>
              <thead><tr><th>Outcome</th><th>Probability</th></tr></thead>
              <tbody>
                {Object.entries(result.probabilities).map(([k, v]) => (
                  <tr key={k}><td>{k}</td><td>{v.toFixed(4)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>          <div className="panel">
            <h3>State inspection</h3>
            {result.statevector && (
              <table className="data-table">
                <thead><tr><th>Basis</th><th>Amplitude</th><th>Phase (rad)</th><th>P</th></tr></thead>
                <tbody>
                  {Object.entries(result.statevector).map(([basis, a]) => (
                    <tr key={basis}>
                      <td>|{basis}⟩</td>
                      <td className="kv">{a.re.toFixed(4)} {a.im >= 0 ? "+" : "−"} {Math.abs(a.im).toFixed(4)}i</td>
                      <td>{Math.atan2(a.im, a.re).toFixed(3)}</td>
                      <td>{a.p.toFixed(6)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {result.density_probabilities && <>
              <p>Exact computational-basis probabilities</p>
              <BarChart entries={Object.entries(result.density_probabilities)} title="Density matrix diagonal" />
            </>}
            {result.bloch_vector && (
              <div className="bloch-readout">
                <h4>Bloch vector</h4>
                {result.bloch_vector.map((v, i) => <div className="bloch-axis" key={i}>
                  <span>{"xyz"[i]}</span><div className="bloch-track"><span style={{left: `${v < 0 ? 50 + 50*v : 50}%`, width: `${50*Math.abs(v)}%`}} /></div><span className="kv">{v.toFixed(4)}</span>
                </div>)}
              </div>
            )}
            {result.entanglement_entropy_bits && (
              <p className="kv" style={{ marginTop: 10 }}>
                Entropy of entanglement per qubit (bits):{" "}
                <b>{result.entanglement_entropy_bits.map((v) => v.toFixed(3)).join(", ")}</b>
              </p>
            )}
            {result.density_summary && (
              <p className="kv">Purity {result.density_summary.purity}, entropy {result.density_summary.entropy_bits} bits</p>
            )}
            {result.warnings?.length > 0 && (
              <ul className="note-list">{result.warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>
            )}
          </div>
        </div>
      )}

      <DistributedPanel buildCircuit={() => buildDocument()} nQubits={nQubits} seed={seed} />
    </div>
  );
}
