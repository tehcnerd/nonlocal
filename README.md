# NONLOCAL — Quantum Entanglement Simulation & Visualization Platform

> **A software-based quantum entanglement simulation and visualization platform designed to demonstrate fundamental principles of quantum mechanics through interactive experiments.**

Powered by **Qiskit**, **Qiskit Aer Simulator**, **FastAPI**, **React 19**, and **TypeScript**.

---

## 🔬 Overview & Key Objectives

**NONLOCAL** bridges theoretical quantum information science with interactive, computational implementations. Rather than relying on physical quantum computer queue times, NONLOCAL operates using IBM Qiskit's high-performance local **Qiskit Aer** simulator.

### Core Objectives:
1. **Entanglement Generation & Demonstration:** Construct and simulate maximally entangled Bell pairs, GHZ states, W states, and product states.
2. **Quantum Measurement Dynamics:** Experiment with Pauli bases ($X, Y, Z$) and arbitrary spherical coordinates $(\theta, \phi)$ on the Bloch sphere, observing wave function collapse and statistical convergence to Born rule probabilities.
3. **Bell Tests & Quantum Non-Locality:** Conduct the **CHSH experiment**, calculate correlation expectation values, and witness violations of classical local realism ($|S| > 2$) up to the **Tsirelson bound** ($2\sqrt{2} \approx 2.8284$).
4. **Decoherence & Open Systems:** Inject realistic environmental noise channels (depolarizing, phase damping/dephasing, amplitude damping) and observe entanglement sudden death and loss of quantum coherence.
5. **Quantum State Exploration:** Inspect statevectors, full density matrices $\rho$, reduced subsystem states $\rho_A = \text{Tr}_B(\rho)$, von Neumann entanglement entropy, Wootters' concurrence, and 3D Bloch vectors.

---

## 🏛️ System Architecture

```
e:\nonlocal\
├── backend\
│   ├── app\
│   │   ├── api\
│   │   │   ├── entanglement.py     # Module 1: Bell, GHZ, W states, concurrence
│   │   │   ├── measurement.py      # Module 2: Pauli X/Y/Z and arbitrary angle bases
│   │   │   ├── bell_test.py        # Module 3: CHSH experiment, S parameter, sweep curve
│   │   │   ├── decoherence.py      # Module 4: Depolarizing, dephasing, damping channels
│   │   │   └── state_explorer.py   # Module 5: Partial trace, density matrices, Werner states
│   │   ├── core\
│   │   │   ├── math_utils.py       # Wootters concurrence, partial trace, von Neumann entropy
│   │   │   └── quantum_engine.py   # Qiskit circuit builder and Aer simulator wrapper
│   │   ├── models\
│   │   │   └── schemas.py          # Pydantic request/response validation
│   │   └── main.py                 # FastAPI application, CORS, static frontend mount
│   ├── tests\
│   │   └── test_simulation.py      # Automated test suite validating all 5 modules
│   └── requirements.txt
├── frontend\
│   ├── src\
│   │   ├── components\
│   │   │   ├── BlochSphere3D.tsx   # Interactive 3D Canvas Bloch sphere
│   │   │   ├── CircuitViewer.tsx   # Interactive visual & ASCII circuit diagram
│   │   │   ├── DensityMatrixViewer.tsx # 2D/3D heatmap of real & imaginary rho
│   │   │   ├── StatevectorVisualizer.tsx # Amplitudes, phase dials, probabilities
│   │   │   ├── ProbabilityHistogram.tsx  # Shot counts vs theoretical probabilities
│   │   │   ├── MathFormula.tsx     # KaTeX quantum formulas
│   │   │   └── Navbar.tsx          # Navigation header and backend status
│   │   ├── modules\
│   │   │   ├── EntanglementLab.tsx # Module 1 UI
│   │   │   ├── MeasurementLab.tsx  # Module 2 UI
│   │   │   ├── BellTestLab.tsx     # Module 3 UI
│   │   │   ├── DecoherenceLab.tsx  # Module 4 UI
│   │   │   └── StateExplorer.tsx   # Module 5 UI
│   │   ├── services\
│   │   │   └── api.ts              # API client connecting frontend to backend
│   │   └── App.tsx                 # Main application layout
│   ├── package.json
│   └── vite.config.ts
├── run.py                          # Unified launcher script
└── README.md
```

---

## ⚡ Quick Start

### 1. Unified Launch (Recommended)
With dependencies installed, run the unified launcher from the project root:

```bash
python run.py
```

This starts the FastAPI backend and automatically serves the pre-built React frontend at **`http://127.0.0.1:8000`**.

### 2. Frontend Development Mode (Hot Reload)
If you wish to edit the frontend with instant hot module replacement:

```bash
# Terminal 1: Run Backend
python run.py

# Terminal 2: Run Vite Dev Server
cd frontend
npm run dev
```
Open **`http://localhost:3000`** (Vite automatically proxies API requests to port 8000).

---

## 🧪 The Five Experimental Modules

### Module 1: Entanglement Laboratory
- **Bell States:** $|\Phi^+\rangle, |\Phi^-\rangle, |\Psi^+\rangle, |\Psi^-\rangle$
- **GHZ States:** $N$-qubit Greenberger-Horne-Zeilinger states $\frac{1}{\sqrt{2}}(|00...0\rangle + |11...1\rangle)$
- **W State:** $\frac{1}{\sqrt{3}}(|100\rangle + |010\rangle + |001\rangle)$
- **Product vs. Entangled States:** Observe that while global pure states have $\text{Tr}(\rho^2) = 1$, their subsystems have $\text{Tr}(\rho_A^2) = 0.5$ and entropy $S = 1$ bit.

### Module 2: Measurement Laboratory
- **Bases:** Standard $Z$, diagonal $X$ (Hadamard), circular $Y$ ($S^\dagger H$), and arbitrary direction $\vec{n}(\theta, \phi)$.
- **Born Rule Verification:** Compares theoretical probabilities $P(m) = |\langle m|\psi\rangle|^2$ against Aer shot distributions with error bars and convergence statistics.

### Module 3: Bell Test Laboratory (CHSH Experiment)
- **Experimental Configuration:** Alice chooses between settings $a, a'$; Bob chooses between $b, b'$.
- **Correlation Expectation:**
  $$E(a, b) = \frac{N_{++} + N_{--} - N_{+-} - N_{-+}}{N_{\text{total}}}$$
- **CHSH Parameter:**
  $$S = E(a, b) - E(a, b') + E(a', b) + E(a', b')$$
- **Non-Locality Verdict:**
  - Classical Local Hidden Variables: $|S| \le 2$
  - Quantum Maximum (Tsirelson): $S = 2\sqrt{2} \approx 2.8284$
- **Interactive Sweep:** Plots $E(\theta_A, \theta_B)$ from $0^\circ$ to $360^\circ$ showing the sinusoidal curve breaching classical boundaries.

### Module 4: Decoherence Laboratory
- **Noise Channels:**
  - Depolarizing noise: $\mathcal{E}(\rho) = (1-p)\rho + \frac{p}{4}I_4$
  - Phase damping (dephasing / $T_2$ decay)
  - Amplitude damping (energy relaxation / $T_1$ spontaneous emission)
- **Quantification:** Plots state fidelity $F(\rho, \rho_0)$, concurrence $C(\rho)$, and purity $\text{Tr}(\rho^2)$ over noise rate $p \in [0, 1]$.

### Module 5: Quantum State Explorer
- **Partial Trace:** Explicit calculation of $\rho_A = \text{Tr}_B(\rho)$ and $\rho_B = \text{Tr}_A(\rho)$.
- **Wootters' Concurrence:**
  $$C(\rho) = \max(0, \lambda_1 - \lambda_2 - \lambda_3 - \lambda_4)$$
- **Werner States:** Demonstrates the sharp transition from separable states ($p \le 1/3$) to entangled states ($p > 1/3$).
- **Bloch Sphere Coordinates:** Interactive 3D visualization showing pure states on the unit sphere ($|\vec{r}| = 1$) and mixed states inside ($|\vec{r}| < 1$).

---

## 🧪 Automated Test Suite

Run the built-in validation suite verifying all 5 modules against theoretical quantum mechanics:

```bash
python backend/tests/test_simulation.py
```

Output:
```text
--- Running NONLOCAL Test Suite ---
[PASS] Health check verified.
[PASS] Module 1 (Entanglement Laboratory) verified.
[PASS] Module 2 (Measurement Laboratory) verified.
[PASS] Module 3 (Bell Test CHSH) verified: S_sim=2.8149 > 2.0 (Violation Confirmed).
[PASS] Module 4 (Decoherence Laboratory) verified.
[PASS] Module 5 (Quantum State Explorer) verified.
=== ALL 5 NONLOCAL MODULES TESTED & VALIDATED SUCCESSFULLY! ===
```

---

## 🛠️ Technology Stack

| Component | Framework / Library | Role |
|---|---|---|
| **Quantum Framework** | Qiskit 2.6 | Circuit compilation, statevector & density matrix algebra |
| **Simulator** | Qiskit Aer 0.18 | High performance local circuit simulation with noise models |
| **Scientific Math** | NumPy 2.4 & SciPy 1.18 | Matrix eigendecompositions, Kraus operators, trace operations |
| **Backend API** | FastAPI 0.165 & Uvicorn | High-throughput asynchronous REST API |
| **Frontend Framework** | React 19 & TypeScript | Dynamic stateful component architecture |
| **Styling & Theme** | Tailwind CSS & Modern CSS | Dark quantum laboratory aesthetic with glassmorphism |
| **Visualization** | HTML5 Canvas & SVG | Interactive 3D Bloch sphere, circuit schematics, Bell sweep curves |
| **Math Rendering** | KaTeX | Fast LaTeX typography for quantum states and formulas |
