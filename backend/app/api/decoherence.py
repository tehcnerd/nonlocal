"""
API endpoints for Module 4: Decoherence Laboratory.
Simulates environmental noise (depolarizing, phase damping, amplitude damping)
using both exact Kraus superoperator representation and Qiskit Aer noisy simulation.
"""

from fastapi import APIRouter, HTTPException
import numpy as np
import scipy.linalg as la
from typing import Dict, Any, List

from app.models.schemas import DecoherenceRequest, DecoherenceSweepRequest
from app.core.quantum_engine import QuantumEngine
from app.core.math_utils import (
    matrix_to_dict,
    purity,
    von_neumann_entropy,
    concurrence_2qubit,
    state_fidelity,
    partial_trace_2qubit,
    density_matrix_to_bloch_vector
)

router = APIRouter(prefix="/api/decoherence", tags=["Decoherence Laboratory"])
engine = QuantumEngine()


def _get_single_qubit_kraus(noise_type: str, p: float) -> List[np.ndarray]:
    """Returns Kraus operators for 1-qubit channels."""
    p = max(0.0, min(1.0, float(p)))
    I = np.array([[1, 0], [0, 1]], dtype=complex)
    X = np.array([[0, 1], [1, 0]], dtype=complex)
    Y = np.array([[0, -1j], [1j, 0]], dtype=complex)
    Z = np.array([[1, 0], [0, -1]], dtype=complex)

    if noise_type == "depolarizing":
        # Depolarizing channel: E(rho) = (1 - p)*rho + p/3*(X rho X + Y rho Y + Z rho Z)
        k0 = np.sqrt(max(0.0, 1.0 - 0.75 * p)) * I
        k1 = np.sqrt(p / 4.0) * X
        k2 = np.sqrt(p / 4.0) * Y
        k3 = np.sqrt(p / 4.0) * Z
        return [k0, k1, k2, k3]

    elif noise_type == "phase_damping":
        # Phase damping / dephasing channel
        e0 = np.array([[1, 0], [0, np.sqrt(max(0.0, 1.0 - p))]], dtype=complex)
        e1 = np.array([[0, 0], [0, np.sqrt(p)]], dtype=complex)
        return [e0, e1]

    elif noise_type == "amplitude_damping":
        # Amplitude damping / T1 energy relaxation towards |0>
        a0 = np.array([[1, 0], [0, np.sqrt(max(0.0, 1.0 - p))]], dtype=complex)
        a1 = np.array([[0, np.sqrt(p)], [0, 0]], dtype=complex)
        return [a0, a1]

    else:
        return [I]


def apply_2qubit_noise_channel(rho_ideal: np.ndarray, noise_type: str, p: float) -> np.ndarray:
    """Applies local noise channel to both qubits: rho_noisy = sum_{i,j} (K_i (x) K_j) rho (K_i (x) K_j)^dag."""
    kraus_1q = _get_single_qubit_kraus(noise_type, p)
    rho_noisy = np.zeros_like(rho_ideal, dtype=complex)

    for ki in kraus_1q:
        for kj in kraus_1q:
            k_2q = np.kron(ki, kj)
            rho_noisy += k_2q @ rho_ideal @ k_2q.conj().T

    # Normalize trace to 1 for numerical precision
    tr = np.trace(rho_noisy)
    if abs(tr) > 1e-12:
        rho_noisy /= tr
    return rho_noisy


@router.post("/simulate")
def simulate_decoherence(req: DecoherenceRequest) -> Dict[str, Any]:
    try:
        # Ideal initial circuit
        if req.state == "psi_minus":
            qc_ideal = engine.build_bell_circuit("psi_minus")
        elif req.state == "separable":
            qc_ideal = engine.build_separable_circuit("zero_zero")
        else:
            qc_ideal = engine.build_bell_circuit("phi_plus")

        # Ideal state
        ideal_state_res = engine.get_statevector_and_metrics(qc_ideal)
        rho_ideal = np.array(ideal_state_res["density_matrix"]["real"], dtype=complex) + \
                    1j * np.array(ideal_state_res["density_matrix"]["imag"], dtype=complex)

        # Apply exact Kraus noise channel
        rho_noisy = apply_2qubit_noise_channel(rho_ideal, req.noise_type, req.noise_rate)

        # Calculate degraded metrics
        f_val = state_fidelity(rho_noisy, rho_ideal)
        c_val = concurrence_2qubit(rho_noisy)
        pur_val = purity(rho_noisy)
        entropy_val = von_neumann_entropy(rho_noisy)

        # Reduced states for Alice & Bob
        rho_A = partial_trace_2qubit(rho_noisy, trace_out=1)
        rho_B = partial_trace_2qubit(rho_noisy, trace_out=0)
        bx_A, by_A, bz_A = density_matrix_to_bloch_vector(rho_A)
        bx_B, by_B, bz_B = density_matrix_to_bloch_vector(rho_B)

        # Run shot simulation with Aer noise model
        aer_noise = engine.build_noise_model(req.noise_type, req.noise_rate)
        sim_results = engine.run_shots(qc_ideal, shots=req.shots, noise_model=aer_noise)

        # Off-diagonal coherence metric (sum of absolute non-diagonal terms)
        off_diag_ideal = float(np.sum(np.abs(rho_ideal)) - np.sum(np.abs(np.diag(rho_ideal))))
        off_diag_noisy = float(np.sum(np.abs(rho_noisy)) - np.sum(np.abs(np.diag(rho_noisy))))
        coherence_retention = (off_diag_noisy / off_diag_ideal * 100) if off_diag_ideal > 1e-6 else 0.0

        return {
            "success": True,
            "state": req.state,
            "noise_type": req.noise_type,
            "noise_rate": req.noise_rate,
            "metrics": {
                "fidelity": float(f_val),
                "concurrence": float(c_val),
                "purity": float(pur_val),
                "von_neumann_entropy": float(entropy_val),
                "coherence_retention_pct": float(coherence_retention),
                "is_entangled": bool(c_val > 1e-4)
            },
            "subsystems": {
                "qubit_0_alice": {
                    "purity": purity(rho_A),
                    "entropy": von_neumann_entropy(rho_A),
                    "bloch_vector": {"x": bx_A, "y": by_A, "z": bz_A}
                },
                "qubit_1_bob": {
                    "purity": purity(rho_B),
                    "entropy": von_neumann_entropy(rho_B),
                    "bloch_vector": {"x": bx_B, "y": by_B, "z": bz_B}
                }
            },
            "density_matrix_ideal": matrix_to_dict(rho_ideal),
            "density_matrix_noisy": matrix_to_dict(rho_noisy),
            "simulation": sim_results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/sweep")
def sweep_decoherence(req: DecoherenceSweepRequest) -> Dict[str, Any]:
    """Sweeps noise parameter p from 0.0 to 1.0 to show entanglement degradation curves."""
    try:
        if req.state == "psi_minus":
            qc_ideal = engine.build_bell_circuit("psi_minus")
        else:
            qc_ideal = engine.build_bell_circuit("phi_plus")

        ideal_state_res = engine.get_statevector_and_metrics(qc_ideal)
        rho_ideal = np.array(ideal_state_res["density_matrix"]["real"], dtype=complex) + \
                    1j * np.array(ideal_state_res["density_matrix"]["imag"], dtype=complex)

        rates = np.linspace(0.0, 1.0, req.steps)
        points: List[Dict[str, Any]] = []

        for p_rate in rates:
            rho_noisy = apply_2qubit_noise_channel(rho_ideal, req.noise_type, float(p_rate))
            f = state_fidelity(rho_noisy, rho_ideal)
            c = concurrence_2qubit(rho_noisy)
            pur = purity(rho_noisy)
            ent = von_neumann_entropy(rho_noisy)

            points.append({
                "noise_rate": float(p_rate),
                "fidelity": float(f),
                "concurrence": float(c),
                "purity": float(pur),
                "entropy": float(ent)
            })

        return {
            "success": True,
            "state": req.state,
            "noise_type": req.noise_type,
            "curve": points
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
