# QuantumLab — workspace audit and research direction

Audit date: 22 December 2026. Baseline: `b6d68146a57cbc4f2010652dcab36bc89748448c`.
Repository: [PrathamKapoor/Quantum-Simulator](https://github.com/PrathamKapoor/Quantum-Simulator).
This is a focused source audit, not an exhaustive proof of every numerical model. Earlier test counts are historical reports, not current-run evidence.

## Existing functionality

| Area | Existing implementation | Main gap |
|---|---|---|
| Circuit simulation | Statevector, density matrix, gates/rotations, structured custom matrices, classical conditions, mid-circuit measurements, reset, noise and seeded sampling | Studio exposed only ideal statevector and adjacent two-qubit gates; operation time columns were not aligned |
| Algorithms | Deutsch/Jozsa, BV, Simon, Grover, QFT/inverse, QPE, bounded Shor, teleportation, dense coding, quantum walks | Surface more of the backend in guided labs; show oracle construction and intermediate state |
| Information | Reduced density matrices, entropy, fidelity, concurrence, negativity, POVM, channels, discrimination, tomography studies | General multi-qubit/process tomography and richer phase/state views |
| Error correction | Repetition, Shor, Steane, five-qubit, toric and rotated planar surface codes; repeated-round, circuit-derived/aware decoding, hook and two-fault analysis | Independent scalable decoder benchmarks and wider-distance validation |
| Networking | Discrete-event links, memory, swapping, schedulers, loss, routing, purification, repeaters and distributed CNOT | Detailed device models, concurrent resource consumption fidelity and independent benchmarking |
| Cryptography | BB84, B92, E91, CHSH, modeled QRNG and lossy BB84 | Finite-key security, realistic detectors; never present simulation as certified security/randomness |
| Optimization/QML | VQE, QAOA, effective H2, classifier, classical reference values | Parameter sweep/optimizer comparison UI and broader chemistry models |
| Hardware/mitigation | Hardware profiles, transpilation, readout mitigation, ZNE | Live hardware calibration/jobs and resource-aware routing beyond greedy approximations |
| Research workflow | SQLite experiments/sweeps, process isolation, job progress, compare, reproduce, CSV | Portable project files, import/export, shareable reproducibility bundles |
| Textbook | McMahon source-indexed experiments and primitive mapping | Latest existing coverage ledger: 413 records; 8 validated, 14 experimental, 318 primitive-only, 59 unverified, 14 not started (previous report, not a full-book implementation) |

Source inventory: 12 navigation destinations, 18 page modules (including embedded QEC panels), 56 backend test modules plus conftest. Existing documentation contains overlapping historical caveats; read the latest sections of LIMITATIONS.md rather than treating its opening section as current.

## Focused literature and product review

| Reference | What it establishes | Implication |
|---|---|---|
| [IBM Quantum Composer](https://quantum.cloud.ibm.com/docs/en/guides/composer) | Graphical circuit editing, statevector/probability/Q-sphere views, generated code, real hardware execution | Add state and phase inspection, standardized circuit interchange and later optional hardware adapters |
| [Quirk](https://github.com/Strilanc/Quirk) | Browser-first exploration of small circuits, immediate visual response, embedded displays | Add step-through inspection, gate descriptions and instant ideal previews within resource limits |
| [Qiskit Aer simulation methods](https://qiskit.github.io/qiskit-aer/tutorials/1_aersimulator.html) | Multiple specialized representations, including stabilizer and matrix product states | Benchmark those representations against the dense engine before adding optional backend selection |
| [Cross et al., OpenQASM 3 (2022)](https://research.ibm.com/publications/openqasm-3-a-broader-and-deeper-quantum-assembly-language) | Circuit interchange covering classical flow and timing/pulse layers | First support a documented safe gate-only subset and report unsupported syntax; never execute imported arbitrary code |
| [Gidney, Stim (2021), Quantum 5, 497](https://doi.org/10.22331/q-2021-07-06-497) | Efficient stabilizer circuit representation and sampling for QEC | Use as independent detector/syndrome oracle and scaling comparator, not as a replacement for non-Clifford simulation |
| [Coopmans et al., NetSquid (2021)](https://doi.org/10.1038/s42005-021-00647-8) | Discrete-event modeling across physical and application layers of networks | Benchmark latency/fidelity under shared input assumptions; separate phenomenological and device-level models |
| [Reinikainen et al. (2024), IEEE CG&A](https://doi.org/10.1109/MCG.2024.3444952) | Interactive visual simulator with immediate feedback and graded exercises for learners | Add guided predictions, feedback, hints and validated assessments |
| [Williams, QCVis (2021)](https://dash.harvard.edu/entities/publication/2910120b-e1f7-479e-8a20-84ea92120ccf) | Novice-oriented circuit visualization evaluated in a user study | Test comprehension and task completion with students rather than assuming a polished interface improves learning |
| [Minimal Gallery](https://minimal.gallery/about/) | Curated web-design inspiration | Use hierarchy, contrast, whitespace, restrained accent, and responsive cards; retain an original instrument-like interface |

The exact AI Connect reference was ambiguous (several unrelated sites use the name); no specific proprietary interface was copied. The first design uses the general gallery-inspired minimalist technical workbench direction.

## Phase 1 implemented

- Unified token-based dark/light theme, grouped navigation, responsive lab gallery and clearer dashboard.
- Circuit palette includes SDG/TDG, CCX and CSWAP. Arbitrary distinct operands for multi-qubit gates, left-to-right operation columns, real keyboard-accessible placement/removal, undo-last, Bell/GHZ/phase presets.
- Density matrix mode samples the diagonal of the unmeasured state (terminal measurement would collapse before sampling). Depolarizing gate noise is optional, probability bounded by the UI. This is a simulator model, not hardware noise calibration.
- Exact density basis probabilities (up to 8 qubits), one-qubit Bloch components, statevector phase in radians, and stale-result indication. Native JSON circuit export, not OpenQASM.
- Corrected complex-unitary density contraction: row axes receive U, column axes receive conjugate U. Prior code gave conjugate evolution for complex gates. Tests use independent full-matrix multiplication, including nonadjacent controlled rotation, plus an API phase-qubit check.
- Corrected QEC lattice check identity: X and Z check indices are local to their families; coordinates, defects and match endpoints now use composite kind:index keys.
- Portable E2E launcher accepts Python and Chromium paths. Book Lab added to navigation exercise. Existing routes and shared backend architecture preserved.

## Priorities after this pass

1. Circuit step timeline, Bloch sphere and Q-sphere, gate inspector and explicit bit ordering; add reversible edits and a safe import parser; compare exact vs shot distribution with uncertainty.
2. QASM 2/3 documented subset interoperability and independently verified round-trips; unsupported constructs must fail clearly.
3. Guided experiment library for university curricula: prediction, parameter controls, explanation, question feedback and reproducible output.
4. Stabilizer/MPS backend adapters and cross-validation against Aer/Stim; memory/latency reporting; no accuracy claims without matching tests.
5. QEC and network benchmark reproducibility; compare identical seeded scenarios against external simulators, with assumptions documented.
6. Deployment architecture: public frontend needs reachable API, persistent storage and appropriate authentication, resource quotas and job isolation. Do not expose the current local research service as an unrestricted public backend.

## Acceptance

For future changes, keep the existing API and browser suites, add independent oracle tests for scientific changes, verify desktop/mobile, check accessibility and capture real screenshots. A green build alone does not establish scientific correctness.

### Current verification evidence

- Focused backend regression (quantum core, API, circuits): 130/130 passed.
- Playwright real-browser smoke + scientific workflows + new studio workflows: 22/22 passed.
- Visual run: dashboard, executed circuit, reduced-width experiments: 3/3 passed; screenshots inspected.
- Surface-code lattice follow-up: 1/1 passed with 8 distinct check positions and no duplicate-key error.
- Frontend TypeScript/Vite production build and oxlint exit 0; pre-existing lint warnings remain.
- Full non-extended suite on updated backend: 1,145 selected, 4 deselected; started but no confirmed final result at handoff. Full browser suite beyond the selected tests not yet certified. Keep this PR draft until complete.
