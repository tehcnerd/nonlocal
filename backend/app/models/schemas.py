"""
Pydantic schemas for API requests and responses in NONLOCAL.
"""

from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any, Union


# --- Module 1: Entanglement Laboratory ---
class EntanglementRequest(BaseModel):
    state_type: str = Field("bell", description="'bell', 'ghz', 'w', 'separable', or 'custom'")
    bell_subtype: Optional[str] = Field("phi_plus", description="'phi_plus', 'phi_minus', 'psi_plus', 'psi_minus'")
    ghz_qubits: Optional[int] = Field(3, description="Number of qubits for GHZ (2-6)")
    separable_subtype: Optional[str] = Field("zero_zero", description="'zero_zero', 'zero_one', 'one_zero', 'one_one', 'plus_plus', 'plus_minus'")
    theta1: Optional[float] = Field(0.0, description="Angle theta for qubit 0 (radians)")
    phi1: Optional[float] = Field(0.0, description="Angle phi for qubit 0 (radians)")
    theta2: Optional[float] = Field(0.0, description="Angle theta for qubit 1 (radians)")
    phi2: Optional[float] = Field(0.0, description="Angle phi for qubit 1 (radians)")
    entanglement_strength: Optional[float] = Field(1.0, description="Coupling / entangler parameter in [0, 1]")
    shots: Optional[int] = Field(1024, description="Measurement shot count")


# --- Module 2: Measurement Laboratory ---
class MeasurementRequest(BaseModel):
    state_type: str = Field("bell", description="Base state before measurement")
    bell_subtype: Optional[str] = Field("phi_plus")
    basis_q0: str = Field("Z", description="Measurement basis for q0: 'X', 'Y', 'Z', 'angle'")
    basis_q1: str = Field("Z", description="Measurement basis for q1: 'X', 'Y', 'Z', 'angle'")
    theta_q0: Optional[float] = Field(0.0, description="Polar angle for q0 if basis is 'angle'")
    phi_q0: Optional[float] = Field(0.0, description="Azimuthal angle for q0 if basis is 'angle'")
    theta_q1: Optional[float] = Field(0.0, description="Polar angle for q1 if basis is 'angle'")
    phi_q1: Optional[float] = Field(0.0, description="Azimuthal angle for q1 if basis is 'angle'")
    shots: int = Field(1024, ge=10, le=100000, description="Number of simulation shots")


# --- Module 3: Bell Test Laboratory ---
class BellTestRequest(BaseModel):
    state: str = Field("phi_plus", description="Entangled state: 'phi_plus' or 'psi_minus'")
    # Alice's two measurement angles (in degrees or radians)
    alice_angle_a: float = Field(0.0, description="Alice setting a (radians)")
    alice_angle_a_prime: float = Field(1.5707963, description="Alice setting a' (pi/2 radians)")
    # Bob's two measurement angles
    bob_angle_b: float = Field(0.785398, description="Bob setting b (pi/4 radians)")
    bob_angle_b_prime: float = Field(2.356194, description="Bob setting b' (3*pi/4 radians)")
    shots_per_setting: int = Field(2048, ge=100, le=50000, description="Shots for each pair (a,b), (a,b'), (a',b), (a',b')")


class BellSweepRequest(BaseModel):
    state: str = Field("phi_plus", description="Entangled state: 'phi_plus' or 'psi_minus'")
    alice_fixed_angle: float = Field(0.0, description="Fixed Alice angle (radians)")
    num_points: int = Field(50, ge=10, le=200, description="Number of sample points for Bob's angle sweep from 0 to 2*pi")
    shots: int = Field(1024, description="Shots per test point")


# --- Module 4: Decoherence Laboratory ---
class DecoherenceRequest(BaseModel):
    state: str = Field("phi_plus", description="Target initial state")
    noise_type: str = Field("depolarizing", description="'depolarizing', 'phase_damping', 'amplitude_damping'")
    noise_rate: float = Field(0.2, ge=0.0, le=1.0, description="Noise parameter in [0, 1]")
    shots: int = Field(1024, description="Measurement shots")


class DecoherenceSweepRequest(BaseModel):
    state: str = Field("phi_plus", description="Target initial state")
    noise_type: str = Field("depolarizing", description="'depolarizing', 'phase_damping', 'amplitude_damping'")
    steps: int = Field(20, ge=5, le=50, description="Number of points from error_rate 0 to 1")


# --- Module 5: Quantum State Explorer ---
class StateExplorerRequest(BaseModel):
    preset: str = Field("phi_plus", description="State preset or 'custom'")
    custom_params: Optional[Dict[str, float]] = Field(
        None,
        description="Optional angles: {'theta0': 0, 'phi0': 0, 'theta1': 0, 'phi1': 0, 'entangle': 1.0}"
    )
