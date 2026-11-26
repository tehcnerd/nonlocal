"""
API endpoints for Module 1: Entanglement Laboratory.
"""

from fastapi import APIRouter, HTTPException
from typing import Dict, Any

from app.models.schemas import EntanglementRequest
from app.core.quantum_engine import QuantumEngine

router = APIRouter(prefix="/api/entanglement", tags=["Entanglement Laboratory"])
engine = QuantumEngine()


@router.post("/simulate")
def simulate_entangled_state(req: EntanglementRequest) -> Dict[str, Any]:
    try:
        if req.state_type == "bell":
            qc = engine.build_bell_circuit(req.bell_subtype or "phi_plus")
        elif req.state_type == "ghz":
            qc = engine.build_ghz_circuit(req.ghz_qubits or 3)
        elif req.state_type == "w":
            qc = engine.build_w_circuit()
        elif req.state_type == "separable":
            qc = engine.build_separable_circuit(
                req.separable_subtype or "zero_zero",
                req.theta1 or 0.0, req.phi1 or 0.0,
                req.theta2 or 0.0, req.phi2 or 0.0
            )
        elif req.state_type == "custom":
            qc = engine.build_custom_entanglement_circuit(
                req.theta1 or 0.0, req.phi1 or 0.0,
                req.theta2 or 0.0, req.phi2 or 0.0,
                req.entanglement_strength if req.entanglement_strength is not None else 1.0
            )
        else:
            raise HTTPException(status_code=400, detail=f"Invalid state_type: {req.state_type}")

        # Exact quantum state analysis
        state_analysis = engine.get_statevector_and_metrics(qc)

        # Measurement execution
        sim_results = engine.run_shots(qc, shots=req.shots or 1024)

        # Circuit diagrams
        circuit_info = engine.circuit_to_json_and_text(qc)

        return {
            "success": True,
            "state_type": req.state_type,
            "circuit": circuit_info,
            "quantum_state": state_analysis,
            "simulation": sim_results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
