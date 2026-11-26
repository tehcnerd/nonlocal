"""
API endpoints for Module 2: Measurement Laboratory.
"""

from fastapi import APIRouter, HTTPException
import numpy as np
from typing import Dict, Any

from app.models.schemas import MeasurementRequest
from app.core.quantum_engine import QuantumEngine

router = APIRouter(prefix="/api/measurement", tags=["Measurement Laboratory"])
engine = QuantumEngine()


@router.post("/simulate")
def simulate_measurement(req: MeasurementRequest) -> Dict[str, Any]:
    try:
        # Build base state (e.g. Bell state or separable)
        if req.state_type == "bell":
            qc_base = engine.build_bell_circuit(req.bell_subtype or "phi_plus")
        elif req.state_type == "separable":
            qc_base = engine.build_separable_circuit("zero_zero")
        elif req.state_type == "plus_plus":
            qc_base = engine.build_separable_circuit("plus_plus")
        else:
            qc_base = engine.build_bell_circuit("phi_plus")

        # Prior to measurement: get pre-measurement exact statevector & density matrix
        pre_state = engine.get_statevector_and_metrics(qc_base)

        # Apply basis rotations
        qc_meas = engine.apply_measurement_basis(
            qc_base, qubit=0, basis=req.basis_q0,
            theta=req.theta_q0 or 0.0, phi=req.phi_q0 or 0.0
        )
        qc_meas = engine.apply_measurement_basis(
            qc_meas, qubit=1, basis=req.basis_q1,
            theta=req.theta_q1 or 0.0, phi=req.phi_q1 or 0.0
        )

        # Post-rotation state before collapse
        rotated_state = engine.get_statevector_and_metrics(qc_meas)

        # Exact theoretical probabilities from rotated statevector
        theoretical_probs = {
            item["bitstring"]: item["probability"]
            for item in rotated_state["statevector"]
        }

        # Simulated shots
        sim_results = engine.run_shots(qc_meas, shots=req.shots)

        # Statistical comparison
        comparison = []
        for bs, p_theo in theoretical_probs.items():
            p_sim = sim_results["probabilities"].get(bs, 0.0)
            diff = abs(p_sim - p_theo)
            rel_err = (diff / p_theo * 100) if p_theo > 1e-4 else 0.0
            comparison.append({
                "bitstring": bs,
                "theoretical_prob": float(p_theo),
                "simulated_prob": float(p_sim),
                "simulated_count": sim_results["counts"].get(bs, 0),
                "absolute_error": float(diff),
                "relative_error_pct": float(rel_err)
            })

        circuit_info = engine.circuit_to_json_and_text(qc_meas)

        return {
            "success": True,
            "pre_measurement_state": pre_state,
            "rotated_state": rotated_state,
            "circuit": circuit_info,
            "measurement_settings": {
                "q0": {"basis": req.basis_q0, "theta": req.theta_q0, "phi": req.phi_q0},
                "q1": {"basis": req.basis_q1, "theta": req.theta_q1, "phi": req.phi_q1},
                "shots": req.shots
            },
            "comparison": comparison,
            "simulation": sim_results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
