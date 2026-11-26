"""
API endpoints for Module 5: Quantum State Explorer.
Detailed mathematical breakdown of statevectors, density matrices, partial traces,
entropy, concurrence, purity, and Bloch sphere projections.
"""

from fastapi import APIRouter, HTTPException
import numpy as np
from typing import Dict, Any

from app.models.schemas import StateExplorerRequest
from app.core.quantum_engine import QuantumEngine
from app.core.math_utils import (
    matrix_to_dict,
    purity,
    von_neumann_entropy,
    concurrence_2qubit,
    partial_trace_2qubit,
    density_matrix_to_bloch_vector
)

router = APIRouter(prefix="/api/state-explorer", tags=["Quantum State Explorer"])
engine = QuantumEngine()


@router.post("/inspect")
def inspect_state(req: StateExplorerRequest) -> Dict[str, Any]:
    try:
        preset = req.preset

        if preset in ["phi_plus", "phi_minus", "psi_plus", "psi_minus"]:
            qc = engine.build_bell_circuit(preset)
            state_data = engine.get_statevector_and_metrics(qc)

        elif preset in ["zero_zero", "zero_one", "one_zero", "one_one", "plus_plus", "plus_minus"]:
            qc = engine.build_separable_circuit(preset)
            state_data = engine.get_statevector_and_metrics(qc)

        elif preset == "werner":
            # Werner state: rho = p * |psi-><psi-| + (1-p)/4 * I_4
            p = req.custom_params.get("p", 0.7) if req.custom_params else 0.7
            qc_singlet = engine.build_bell_circuit("psi_minus")
            singlet_res = engine.get_statevector_and_metrics(qc_singlet)
            rho_singlet = np.array(singlet_res["density_matrix"]["real"], dtype=complex) + \
                          1j * np.array(singlet_res["density_matrix"]["imag"], dtype=complex)

            I4 = np.eye(4, dtype=complex)
            rho_werner = p * rho_singlet + (1.0 - p) * 0.25 * I4

            rho_A = partial_trace_2qubit(rho_werner, trace_out=1)
            rho_B = partial_trace_2qubit(rho_werner, trace_out=0)
            c = concurrence_2qubit(rho_werner)
            s_A = von_neumann_entropy(rho_A)
            s_B = von_neumann_entropy(rho_B)
            s_AB = von_neumann_entropy(rho_werner)
            bx_A, by_A, bz_A = density_matrix_to_bloch_vector(rho_A)
            bx_B, by_B, bz_B = density_matrix_to_bloch_vector(rho_B)

            state_data = {
                "num_qubits": 2,
                "statevector": None,  # Mixed state has no single statevector
                "density_matrix": matrix_to_dict(rho_werner),
                "purity": purity(rho_werner),
                "is_pure": False,
                "subsystems": {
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
                },
                "entanglement": {
                    "concurrence": c,
                    "von_neumann_entropy": s_A,
                    "quantum_mutual_information": float(s_A + s_B - s_AB),
                    "is_entangled": bool(c > 1e-4),
                    "classification": "Entangled Werner State" if c > 0 else "Separable Werner State (p <= 1/3)"
                }
            }
            return {"success": True, "preset": preset, "data": state_data}

        elif preset == "custom":
            params = req.custom_params or {}
            theta1 = params.get("theta1", 0.0)
            phi1 = params.get("phi1", 0.0)
            theta2 = params.get("theta2", 0.0)
            phi2 = params.get("phi2", 0.0)
            strength = params.get("entanglement_strength", 1.0)
            qc = engine.build_custom_entanglement_circuit(theta1, phi1, theta2, phi2, strength)
            state_data = engine.get_statevector_and_metrics(qc)

        else:
            raise HTTPException(status_code=400, detail=f"Unknown preset: {preset}")

        # Compute mutual info for 2-qubit states
        if state_data.get("subsystems"):
            s_A = state_data["subsystems"]["qubit_0_alice"]["entropy"]
            s_B = state_data["subsystems"]["qubit_1_bob"]["entropy"]
            # For pure global states, S(AB) = 0, so mutual info I(A:B) = 2 * S(A)
            state_data["entanglement"]["quantum_mutual_information"] = float(s_A + s_B)

        return {
            "success": True,
            "preset": preset,
            "circuit": engine.circuit_to_json_and_text(qc) if 'qc' in locals() else None,
            "data": state_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
