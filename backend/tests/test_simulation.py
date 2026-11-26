"""
Automated Test & Verification Suite for NONLOCAL Quantum Simulation Engine.
Direct function verification validating all 3 core modules against theoretical quantum mechanics.
"""

import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.models.schemas import (
    EntanglementRequest,
    MeasurementRequest,
    BellTestRequest,
    BellSweepRequest,
)
from app.api.entanglement import simulate_entangled_state
from app.api.measurement import simulate_measurement
from app.api.bell_test import run_chsh_experiment, sweep_bell_curve
from app.main import health_check


def test_health():
    res = health_check()
    assert res["status"] == "healthy"
    assert len(res["modules"]) == 3
    print("[PASS] Health check verified.")


def test_module_1_entanglement():
    # Test Bell state Phi+
    req = EntanglementRequest(state_type="bell", bell_subtype="phi_plus", shots=2048)
    data = simulate_entangled_state(req)
    assert data["success"] is True
    ent = data["quantum_state"]["entanglement"]
    assert ent["is_entangled"] is True
    assert abs(ent["concurrence"] - 1.0) < 1e-4
    assert abs(ent["von_neumann_entropy"] - 1.0) < 1e-4
    assert abs(data["quantum_state"]["purity"] - 1.0) < 1e-4

    # Test Separable state |00>
    req_sep = EntanglementRequest(state_type="separable", separable_subtype="zero_zero", shots=1024)
    data_sep = simulate_entangled_state(req_sep)
    ent_sep = data_sep["quantum_state"]["entanglement"]
    assert ent_sep["is_entangled"] is False
    assert abs(ent_sep["concurrence"]) < 1e-4
    assert abs(ent_sep["von_neumann_entropy"]) < 1e-4

    print("[PASS] Module 1 (Mint the Pair) verified.")


def test_module_2_measurement():
    # Test measurement in X basis for Bell state |Phi+>
    req = MeasurementRequest(
        state_type="bell",
        bell_subtype="phi_plus",
        basis_q0="X",
        basis_q1="X",
        shots=2048
    )
    data = simulate_measurement(req)
    assert data["success"] is True
    assert len(data["comparison"]) == 4

    for item in data["comparison"]:
        assert item["absolute_error"] < 0.08

    print("[PASS] Module 2 (Flip at an Angle) verified.")


def test_module_3_bell_test_chsh():
    # Optimal CHSH violation settings
    req = BellTestRequest(
        state="phi_plus",
        alice_angle_a=0.0,
        alice_angle_a_prime=1.5707963267948966,  # pi/2
        bob_angle_b=0.7853981633974483,         # pi/4
        bob_angle_b_prime=2.356194490192345,     # 3*pi/4
        shots_per_setting=4096
    )
    data = run_chsh_experiment(req)
    chsh = data["chsh_result"]
    assert chsh["violation_detected"] is True
    assert abs(chsh["S_theoretical"] - 2.8284) < 0.01
    assert chsh["S_simulated"] > 2.0  # Refutes classical realism
    assert chsh["violation_amount"] > 0.5

    # Sweep curve
    sweep_req = BellSweepRequest(
        state="phi_plus",
        alice_fixed_angle=0.0,
        num_points=20,
        shots=512
    )
    sweep_data = sweep_bell_curve(sweep_req)
    assert len(sweep_data["points"]) == 20

    print(f"[PASS] Module 3 (The Impossible Scoreboard) verified: S_sim={chsh['S_simulated']:.4f} > 2.0.")


if __name__ == "__main__":
    print("--- Running NONLOCAL Test Suite ---")
    test_health()
    test_module_1_entanglement()
    test_module_2_measurement()
    test_module_3_bell_test_chsh()
    print("=== ALL 3 NONLOCAL MODULES TESTED & VALIDATED SUCCESSFULLY! ===")
