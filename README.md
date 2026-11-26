# NONLOCAL — Understanding Quantum Entanglement

An interactive quantum entanglement simulation platform powered by **Qiskit Aer**, **FastAPI**, and **React**.

Instead of only plotting statevectors and matrices, **NONLOCAL** walks through entanglement using **two polarized sunglasses**—showing how paired photons behave at `0°`, `45°`, and `90°`, and why their `85.4%` coordination rate breaks the `75.0%` classical ceiling (`|S| ≤ 2.0`).

---

## Core Modules

1. **01 / Paired Photons (`EntanglementLab`)**
   - Live optical animation of paired photons traveling to Alice's and Bob's polarized lenses (`PASS` / `BLOCK`).
   - Compare entangled Bell pairs (`|Φ⁺⟩`, `|Φ⁻⟩`, `|Ψ⁺⟩`, `|Ψ⁻⟩`) against unlinked product states (`|00⟩`, `|++⟩`, etc.).
   - Inspect link strength (concurrence), single-lens randomness (von Neumann entropy), pair purity, quantum circuit, statevector, Bloch spheres, density matrix, and Qiskit Aer shot counts.

2. **02 / Tilt the Lens (`MeasurementLab`)**
   - Rotate Alice's and Bob's polarizing lenses across `Z` (Vertical), `X` (Diagonal), `Y` (Circular), or arbitrary `(θ, φ)` angles.
   - Observe how individual lens outcomes stay 50/50 while joint agreement shifts smoothly with the angle between lenses, verified against Born rule predictions.

3. **03 / The Scoreboard (`BellTestLab`)**
   - Run the **CHSH Bell test** across 4 lens-angle combinations `(a, b)`, `(a, b')`, `(a', b)`, `(a', b')`.
   - Compare the simulated win rate and CHSH parameter `S` against the classical pre-planned ceiling (`75.0%` / `|S| ≤ 2.0`) up to the quantum maximum (`85.4%` / `2√2 ≈ 2.8284`).
   - Sweep Bob's lens angle from `0°` to `360°` to compare the quantum cosine correlation curve against the classical linear bound.

---

## Project Structure

```text
nonlocal/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── entanglement.py     # /api/entanglement/simulate
│   │   │   ├── measurement.py      # /api/measurement/simulate
│   │   │   └── bell_test.py        # /api/bell-test/chsh & /sweep
│   │   ├── core/
│   │   │   ├── math_utils.py       # Concurrence, partial trace, entropy, CHSH math
│   │   │   └── quantum_engine.py   # Qiskit circuit builder & AerSimulator wrapper
│   │   ├── models/
│   │   │   └── schemas.py          # Pydantic request schemas
│   │   └── main.py                 # FastAPI app & static frontend mount
│   ├── tests/
│   │   └── test_simulation.py      # Validation suite for all 3 modules
│   └── requirements.txt
├── frontend/
│   ├── public/
│   │   └── renaissance-hero.jpg    # Vermeer's The Astronomer (1668)
│   ├── src/
│   │   ├── components/
│   │   │   ├── LandingPage.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── PhotonLensAnimation.tsx
│   │   │   ├── BlochSphere3D.tsx
│   │   │   ├── CircuitViewer.tsx
│   │   │   ├── DensityMatrixViewer.tsx
│   │   │   ├── StatevectorVisualizer.tsx
│   │   │   ├── ProbabilityHistogram.tsx
│   │   │   └── MathFormula.tsx
│   │   ├── modules/
│   │   │   ├── EntanglementLab.tsx
│   │   │   ├── MeasurementLab.tsx
│   │   │   └── BellTestLab.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── types/
│   │   │   └── quantum.ts
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
├── run.py                          # Unified launcher
└── README.md
```

---

## Quick Start

### Run the App

```bash
python run.py
```

If using the project virtual environment:

```bash
.venv/bin/python run.py
```

Open **`http://127.0.0.1:8000`**. FastAPI serves both the `/api/*` endpoints and the built React frontend from `frontend/dist`.

### Frontend Development (Hot Reload)

```bash
# Terminal 1: Backend
.venv/bin/python run.py

# Terminal 2: Vite Dev Server (proxies /api to port 8000)
cd frontend
npm run dev
```

To rebuild the production frontend bundle:

```bash
cd frontend
npm run build
```

---

## Tests

Run the backend verification suite:

```bash
.venv/bin/python backend/tests/test_simulation.py
```

Expected output:

```text
--- Running NONLOCAL Test Suite ---
[PASS] Health check verified.
[PASS] Module 1 (Mint the Pair) verified.
[PASS] Module 2 (Flip at an Angle) verified.
[PASS] Module 3 (The Impossible Scoreboard) verified: S_sim=2.8149 > 2.0.
=== ALL 3 NONLOCAL MODULES TESTED & VALIDATED SUCCESSFULLY! ===
```

---

## Stack

- **Backend**: Python, FastAPI, Uvicorn, Qiskit, Qiskit Aer, NumPy, SciPy
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, KaTeX, HTML5 Canvas
