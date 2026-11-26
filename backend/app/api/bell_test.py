"""
API endpoints for Module 3: Bell Test Laboratory (CHSH Experiment).
"""

from fastapi import APIRouter, HTTPException
import numpy as np
from typing import Dict, Any, List

from app.models.schemas import BellTestRequest, BellSweepRequest
from app.core.quantum_engine import QuantumEngine
from app.core.math_utils import chsh_correlation_from_counts, chsh_parameter

router = APIRouter(prefix="/api/bell-test", tags=["Bell Test Laboratory"])
engine = QuantumEngine()


def _run_single_setting(state_name: str, angle_a: float, angle_b: float, shots: int) -> Dict[str, Any]:
    """Runs a single CHSH measurement pairing with Alice at angle_a and Bob at angle_b."""
    if state_name == "psi_minus":
        qc = engine.build_bell_circuit("psi_minus")
    else:
        qc = engine.build_bell_circuit("phi_plus")

    # Alice measures in direction rotated by angle_a in X-Z plane (Ry rotation)
    qc.ry(-angle_a, 0)
    # Bob measures in direction rotated by angle_b
    qc.ry(-angle_b, 1)

    # Theoretical exact expectation value
    state_metrics = engine.get_statevector_and_metrics(qc)
    theo_probs = {item["bitstring"]: item["probability"] for item in state_metrics["statevector"]}
    theo_e = (
        theo_probs.get("00", 0.0) + theo_probs.get("11", 0.0) -
        theo_probs.get("01", 0.0) - theo_probs.get("10", 0.0)
    )

    # Simulated shots
    sim = engine.run_shots(qc, shots=shots)
    sim_e, norm_probs = chsh_correlation_from_counts(sim["counts"])

    return {
        "angle_a": float(angle_a),
        "angle_b": float(angle_b),
        "angle_a_deg": float(np.degrees(angle_a)),
        "angle_b_deg": float(np.degrees(angle_b)),
        "counts": sim["counts"],
        "simulated_correlation": float(sim_e),
        "theoretical_correlation": float(theo_e),
        "probabilities": norm_probs
    }


@router.post("/chsh")
def run_chsh_experiment(req: BellTestRequest) -> Dict[str, Any]:
    try:
        shots = req.shots_per_setting
        # 4 measurement configurations for CHSH:
        # (a, b), (a, b'), (a', b), (a', b')
        meas_ab = _run_single_setting(req.state, req.alice_angle_a, req.bob_angle_b, shots)
        meas_ab_prime = _run_single_setting(req.state, req.alice_angle_a, req.bob_angle_b_prime, shots)
        meas_a_prime_b = _run_single_setting(req.state, req.alice_angle_a_prime, req.bob_angle_b, shots)
        meas_a_prime_b_prime = _run_single_setting(req.state, req.alice_angle_a_prime, req.bob_angle_b_prime, shots)

        # Simulated S parameter: S = E(a,b) - E(a,b') + E(a',b) + E(a',b')
        s_sim = chsh_parameter(
            meas_ab["simulated_correlation"],
            meas_ab_prime["simulated_correlation"],
            meas_a_prime_b["simulated_correlation"],
            meas_a_prime_b_prime["simulated_correlation"]
        )

        # Theoretical S parameter
        s_theo = chsh_parameter(
            meas_ab["theoretical_correlation"],
            meas_ab_prime["theoretical_correlation"],
            meas_a_prime_b["theoretical_correlation"],
            meas_a_prime_b_prime["theoretical_correlation"]
        )

        classical_bound = 2.0
        tsirelson_bound = float(2 * np.sqrt(2))  # approx 2.828427
        is_violated_sim = abs(s_sim) > classical_bound
        is_violated_theo = abs(s_theo) > classical_bound

        return {
            "success": True,
            "state": req.state,
            "settings": {
                "alice": {
                    "a_rad": req.alice_angle_a, "a_deg": float(np.degrees(req.alice_angle_a)),
                    "a_prime_rad": req.alice_angle_a_prime, "a_prime_deg": float(np.degrees(req.alice_angle_a_prime))
                },
                "bob": {
                    "b_rad": req.bob_angle_b, "b_deg": float(np.degrees(req.bob_angle_b)),
                    "b_prime_rad": req.bob_angle_b_prime, "b_prime_deg": float(np.degrees(req.bob_angle_b_prime))
                }
            },
            "sub_experiments": {
                "E_ab": meas_ab,
                "E_ab_prime": meas_ab_prime,
                "E_a_prime_b": meas_a_prime_b,
                "E_a_prime_b_prime": meas_a_prime_b_prime
            },
            "chsh_result": {
                "S_simulated": float(s_sim),
                "S_theoretical": float(s_theo),
                "classical_bound": classical_bound,
                "tsirelson_bound": tsirelson_bound,
                "violation_detected": is_violated_sim,
                "violation_amount": float(max(0.0, abs(s_sim) - classical_bound)),
                "quantum_percentage_of_max": float(abs(s_sim) / tsirelson_bound * 100)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/sweep")
def sweep_bell_curve(req: BellSweepRequest) -> Dict[str, Any]:
    """Sweeps Bob's angle from 0 to 2*pi with Alice fixed to trace the quantum correlation curve."""
    try:
        bob_angles = np.linspace(0, 2 * np.pi, req.num_points)
        curve_data: List[Dict[str, Any]] = []

        for b_ang in bob_angles:
            res = _run_single_setting(req.state, req.alice_fixed_angle, float(b_ang), req.shots)
            delta_theta = float(req.alice_fixed_angle - b_ang)
            # Classical local hidden variable bound correlation
            # For LHV, max correlation is linear triangle: 1 - 2*|delta_theta|/pi (normalized)
            delta_mod = abs((delta_theta + np.pi) % (2 * np.pi) - np.pi)
            classical_corr = float(1.0 - 2.0 * delta_mod / np.pi)

            curve_data.append({
                "bob_angle_rad": float(b_ang),
                "bob_angle_deg": float(np.degrees(b_ang)),
                "delta_angle_deg": float(np.degrees(delta_theta)),
                "simulated_correlation": res["simulated_correlation"],
                "theoretical_correlation": res["theoretical_correlation"],
                "classical_limit_correlation": classical_corr
            })

        return {
            "success": True,
            "state": req.state,
            "alice_fixed_angle": req.alice_fixed_angle,
            "points": curve_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
