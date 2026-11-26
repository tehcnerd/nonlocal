"""
Core Quantum Simulation Engine for NONLOCAL.
Wraps Qiskit and Qiskit Aer to build circuits, apply measurement rotations,
inject environmental noise models, and run both statevector and shot simulations.
"""

import numpy as np
from typing import Dict, List, Tuple, Any, Optional
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector, DensityMatrix
from qiskit_aer import AerSimulator
from qiskit_aer.noise import (
    NoiseModel,
    depolarizing_error,
    phase_damping_error,
    amplitude_damping_error,
    thermal_relaxation_error
)

from app.core.math_utils import (
    statevector_to_density_matrix,
    statevector_to_dict,
    matrix_to_dict,
    purity,
    von_neumann_entropy,
    concurrence_2qubit,
    partial_trace_2qubit,
    density_matrix_to_bloch_vector
)


class QuantumEngine:
    def __init__(self):
        self.aer_sim = AerSimulator()

    def build_bell_circuit(self, bell_type: str = "phi_plus") -> QuantumCircuit:
        """
        Creates 2-qubit Bell states:
        - phi_plus:  (|00> + |11>) / sqrt(2)  [H(0), CX(0,1)]
        - phi_minus: (|00> - |11>) / sqrt(2)  [X(0), H(0), CX(0,1)]
        - psi_plus:  (|01> + |10>) / sqrt(2)  [X(1), H(0), CX(0,1)]
        - psi_minus: (|01> - |10>) / sqrt(2)  [X(0), X(1), H(0), CX(0,1)]
        """
        qc = QuantumCircuit(2, name=bell_type)
        if bell_type == "phi_plus":
            qc.h(0)
            qc.cx(0, 1)
        elif bell_type == "phi_minus":
            qc.x(0)
            qc.h(0)
            qc.cx(0, 1)
        elif bell_type == "psi_plus":
            qc.x(1)
            qc.h(0)
            qc.cx(0, 1)
        elif bell_type == "psi_minus":
            qc.x(0)
            qc.x(1)
            qc.h(0)
            qc.cx(0, 1)
        else:
            raise ValueError(f"Unknown Bell state type: {bell_type}")
        return qc

    def build_ghz_circuit(self, n_qubits: int = 3) -> QuantumCircuit:
        """Creates an n-qubit Greenberger-Horne-Zeilinger (GHZ) state: (|00...0> + |11...1>) / sqrt(2)."""
        if n_qubits < 2 or n_qubits > 6:
            raise ValueError("GHZ qubits must be between 2 and 6.")
        qc = QuantumCircuit(n_qubits, name=f"GHZ_{n_qubits}")
        qc.h(0)
        for i in range(n_qubits - 1):
            qc.cx(i, i + 1)
        return qc

    def build_w_circuit(self) -> QuantumCircuit:
        """
        Creates a 3-qubit W state: (|001> + |010> + |100>) / sqrt(3).
        Construction using single-qubit rotations and controlled gates:
        theta = 2 * arccos(1/sqrt(3)) approx 1.9106 rad
        """
        qc = QuantumCircuit(3, name="W_state")
        theta = 2 * np.arccos(1 / np.sqrt(3))
        qc.ry(theta, 0)
        qc.ch(0, 1)
        qc.cx(1, 2)
        qc.cx(0, 1)
        qc.x(0)
        return qc

    def build_separable_circuit(self, state_name: str = "zero_zero",
                                theta1: float = 0.0, phi1: float = 0.0,
                                theta2: float = 0.0, phi2: float = 0.0) -> QuantumCircuit:
        """Creates unentangled/separable product states |psi_0> (x) |psi_1>."""
        qc = QuantumCircuit(2, name=state_name)
        if state_name == "zero_zero":
            pass  # |00>
        elif state_name == "zero_one":
            qc.x(1)  # |01>
        elif state_name == "one_zero":
            qc.x(0)  # |10>
        elif state_name == "one_one":
            qc.x(0)
            qc.x(1)  # |11>
        elif state_name == "plus_plus":
            qc.h(0)
            qc.h(1)  # |++>
        elif state_name == "plus_minus":
            qc.h(0)
            qc.x(1)
            qc.h(1)  # |+->
        elif state_name == "custom_product":
            # Arbitrary single-qubit product state
            qc.ry(theta1, 0)
            qc.rz(phi1, 0)
            qc.ry(theta2, 1)
            qc.rz(phi2, 1)
        else:
            raise ValueError(f"Unknown separable state name: {state_name}")
        return qc

    def build_custom_entanglement_circuit(self, theta1: float, phi1: float,
                                          theta2: float, phi2: float,
                                          entanglement_strength: float = 1.0) -> QuantumCircuit:
        """
        Builds a custom 2-qubit state with tunable entanglement.
        Applies local rotations on each qubit, followed by a controlled-RY or CNOT gate
        scaled by entanglement_strength in [0, 1].
        """
        qc = QuantumCircuit(2, name="Custom_Entanglement")
        qc.ry(theta1, 0)
        qc.rz(phi1, 0)
        qc.ry(theta2, 1)
        qc.rz(phi2, 1)
        if entanglement_strength > 0:
            # Controlled rotation by strength * pi
            qc.cry(entanglement_strength * np.pi, 0, 1)
        return qc

    def apply_measurement_basis(self, qc: QuantumCircuit, qubit: int, basis: str = "Z",
                                theta: float = 0.0, phi: float = 0.0) -> QuantumCircuit:
        """
        Applies pre-measurement rotation to project onto the chosen basis:
        - 'Z': standard computational basis |0>, |1> (no gate needed)
        - 'X': diagonal basis |+>, |-> (apply H gate)
        - 'Y': circular basis |i>, |-i> (apply S_dagger then H: rz(-pi/2) then h)
        - 'angle': arbitrary Bloch sphere direction (theta, phi) -> rz(-phi) then ry(-theta)
        """
        meas_qc = qc.copy()
        if basis == "Z":
            pass
        elif basis == "X":
            meas_qc.h(qubit)
        elif basis == "Y":
            meas_qc.sdg(qubit)
            meas_qc.h(qubit)
        elif basis == "angle":
            meas_qc.rz(-phi, qubit)
            meas_qc.ry(-theta, qubit)
        else:
            raise ValueError(f"Unknown basis: {basis}")
        return meas_qc

    def get_statevector_and_metrics(self, qc: QuantumCircuit) -> Dict[str, Any]:
        """Calculates exact statevector, density matrix, reduced matrices, entropy, and concurrence."""
        sv = Statevector.from_instruction(qc)
        sv_data = np.asarray(sv.data, dtype=complex)
        rho = statevector_to_density_matrix(sv_data)
        n_qubits = qc.num_qubits

        res: Dict[str, Any] = {
            "num_qubits": n_qubits,
            "statevector": statevector_to_dict(sv_data),
            "density_matrix": matrix_to_dict(rho),
            "purity": purity(rho),
        }

        # 2-qubit specific entanglement properties
        if n_qubits == 2:
            rho_A = partial_trace_2qubit(rho, trace_out=1)  # keep Alice (q0)
            rho_B = partial_trace_2qubit(rho, trace_out=0)  # keep Bob (q1)

            s_A = von_neumann_entropy(rho_A)
            s_B = von_neumann_entropy(rho_B)
            c = concurrence_2qubit(rho)

            bx_A, by_A, bz_A = density_matrix_to_bloch_vector(rho_A)
            bx_B, by_B, bz_B = density_matrix_to_bloch_vector(rho_B)

            res["subsystems"] = {
                "qubit_0_alice": {
                    "density_matrix": matrix_to_dict(rho_A),
                    "purity": purity(rho_A),
                    "entropy": s_A,
                    "bloch_vector": {"x": bx_A, "y": by_A, "z": bz_A}
                },
                "qubit_1_bob": {
                    "density_matrix": matrix_to_dict(rho_B),
                    "purity": purity(rho_B),
                    "entropy": s_B,
                    "bloch_vector": {"x": bx_B, "y": by_B, "z": bz_B}
                }
            }
            res["entanglement"] = {
                "concurrence": c,
                "von_neumann_entropy": s_A,
                "is_entangled": bool(c > 1e-4 or s_A > 1e-4),
                "classification": "Maximally Entangled" if c > 0.99 else (
                    "Partially Entangled" if c > 1e-4 else "Separable (Product State)"
                )
            }

        return res

    def run_shots(self, qc: QuantumCircuit, shots: int = 1024,
                  noise_model: Optional[NoiseModel] = None,
                  seed: Optional[int] = 42) -> Dict[str, Any]:
        """Runs quantum circuit on AerSimulator with measurements."""
        qc_meas = qc.copy()
        qc_meas.measure_all()

        result = self.aer_sim.run(qc_meas, shots=shots, noise_model=noise_model, seed_simulator=seed).result()
        counts = result.get_counts()
        total_shots = sum(counts.values())

        # Ensure all possible bitstrings are present for consistency
        n_qubits = qc.num_qubits
        all_bitstrings = [format(i, f'0{n_qubits}b') for i in range(2**n_qubits)]
        counts_full = {bs: counts.get(bs, 0) for bs in all_bitstrings}
        probabilities = {bs: counts_full[bs] / total_shots for bs in all_bitstrings}

        return {
            "shots": total_shots,
            "counts": counts_full,
            "probabilities": probabilities
        }

    def circuit_to_json_and_text(self, qc: QuantumCircuit) -> Dict[str, Any]:
        """Provides both plain text ascii circuit drawing and JSON structured gate list."""
        try:
            text_diag = str(qc.draw(output='text'))
        except Exception:
            text_diag = "Circuit diagram unavailable."

        gates = []
        for instruction in qc.data:
            op = instruction.operation
            q_indices = [qc.find_bit(q).index for q in instruction.qubits]
            params = [float(p) for p in op.params] if hasattr(op, 'params') else []
            gates.append({
                "name": op.name,
                "qubits": q_indices,
                "params": params
            })

        return {
            "text": text_diag,
            "num_qubits": qc.num_qubits,
            "gates": gates
        }

    def build_noise_model(self, noise_type: str, error_rate: float) -> NoiseModel:
        """
        Builds environmental noise model for decoherence experiments:
        - 'depolarizing': depolarizing channel
        - 'phase_damping': phase damping / dephasing
        - 'amplitude_damping': energy relaxation T1 decay
        """
        noise = NoiseModel()
        error_rate = max(0.0, min(1.0, error_rate))
        if error_rate <= 1e-6:
            return noise

        if noise_type == "depolarizing":
            # 1-qubit depolarizing error
            err_1q = depolarizing_error(error_rate, 1)
            noise.add_all_qubit_quantum_error(err_1q, ['h', 'x', 'y', 'z', 'ry', 'rz', 'sdg', 'id'])
            # 2-qubit depolarizing error
            err_2q = depolarizing_error(min(1.0, error_rate * 1.5), 2)
            noise.add_all_qubit_quantum_error(err_2q, ['cx', 'cry'])

        elif noise_type == "phase_damping":
            err_phase = phase_damping_error(error_rate)
            noise.add_all_qubit_quantum_error(err_phase, ['h', 'x', 'y', 'z', 'ry', 'rz', 'sdg', 'id'])
            err_phase_2q = err_phase.tensor(err_phase)
            noise.add_all_qubit_quantum_error(err_phase_2q, ['cx', 'cry'])

        elif noise_type == "amplitude_damping":
            err_amp = amplitude_damping_error(error_rate)
            noise.add_all_qubit_quantum_error(err_amp, ['h', 'x', 'y', 'z', 'ry', 'rz', 'sdg', 'id'])
            err_amp_2q = err_amp.tensor(err_amp)
            noise.add_all_qubit_quantum_error(err_amp_2q, ['cx', 'cry'])

        return noise
