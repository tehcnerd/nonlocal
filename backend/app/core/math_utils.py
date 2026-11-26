"""
Quantum mathematical utilities for NONLOCAL.
Provides robust implementations of:
- Partial trace and reduced density matrices
- Von Neumann entropy
- Two-qubit concurrence (Wootters' formula)
- State fidelity & purity
- Bloch vector projection
- CHSH correlation and Bell parameters
"""

import numpy as np
import scipy.linalg as la
from typing import Dict, List, Tuple, Any, Optional

# Pauli Matrices
SIGMA_I = np.array([[1, 0], [0, 1]], dtype=complex)
SIGMA_X = np.array([[0, 1], [1, 0]], dtype=complex)
SIGMA_Y = np.array([[0, -1j], [1j, 0]], dtype=complex)
SIGMA_Z = np.array([[1, 0], [0, -1]], dtype=complex)


def statevector_to_density_matrix(sv: np.ndarray) -> np.ndarray:
    """Converts a statevector |psi> to density matrix rho = |psi><psi|."""
    sv_col = np.asarray(sv, dtype=complex).reshape(-1, 1)
    return sv_col @ sv_col.conj().T


def purity(rho: np.ndarray) -> float:
    """Computes purity gamma = Tr(rho^2). Purity is 1 for pure states, < 1 for mixed states."""
    rho = np.asarray(rho, dtype=complex)
    return float(np.real(np.trace(rho @ rho)))


def von_neumann_entropy(rho: np.ndarray, base: float = 2.0) -> float:
    """
    Computes von Neumann entropy S(rho) = -Tr(rho log_b rho) = -sum_i lambda_i log_b lambda_i.
    Uses eigenvalue decomposition.
    """
    rho = np.asarray(rho, dtype=complex)
    eigenvalues = np.real(la.eigvals(rho))
    # Filter out numerical artifacts <= 0
    eigenvalues = eigenvalues[eigenvalues > 1e-12]
    if len(eigenvalues) == 0:
        return 0.0
    entropy = -np.sum(eigenvalues * (np.log(eigenvalues) / np.log(base)))
    return float(max(0.0, entropy))


def partial_trace_2qubit(rho: np.ndarray, trace_out: int) -> np.ndarray:
    """
    Computes partial trace of a 2-qubit (4x4) density matrix.
    trace_out = 0: trace out qubit 0 (Alice), keeping qubit 1 (Bob) -> rho_B (2x2)
    trace_out = 1: trace out qubit 1 (Bob), keeping qubit 0 (Alice) -> rho_A (2x2)

    Standard Qiskit qubit ordering convention: qubit 0 is rightmost in bitstring |q1 q0>.
    Here we handle standard tensor product order:
    rho has basis {|00>, |01>, |10>, |11>}, where index = 2*q1 + q0.
    """
    rho = np.asarray(rho, dtype=complex)
    if rho.shape != (4, 4):
        raise ValueError(f"Expected 4x4 matrix, got {rho.shape}")

    # Reshape to tensor indices: (q1_bra, q0_bra, q1_ket, q0_ket)
    rho_tensor = rho.reshape((2, 2, 2, 2))

    if trace_out == 0:
        # Trace over qubit 0 (axis 1 and 3): rho_B[q1_bra, q1_ket] = sum_{q0} rho[q1_bra, q0, q1_ket, q0]
        rho_reduced = np.trace(rho_tensor, axis1=1, axis2=3)
    elif trace_out == 1:
        # Trace over qubit 1 (axis 0 and 2): rho_A[q0_bra, q0_ket] = sum_{q1} rho[q1, q0_bra, q1, q0_ket]
        rho_reduced = np.trace(rho_tensor, axis1=0, axis2=2)
    else:
        raise ValueError("trace_out must be 0 or 1 for 2-qubit system.")

    return rho_reduced


def concurrence_2qubit(rho: np.ndarray) -> float:
    """
    Computes Wootters' concurrence C(rho) for an arbitrary 2-qubit density matrix.
    C(rho) = max(0, lambda_1 - lambda_2 - lambda_3 - lambda_4)
    where lambda_i are square roots of eigenvalues of rho * (sigma_y (x) sigma_y) * rho^* * (sigma_y (x) sigma_y)
    in decreasing order.
    Returns value in [0, 1]. C=0 means separable, C=1 means maximally entangled.
    """
    rho = np.asarray(rho, dtype=complex)
    if rho.shape != (4, 4):
        return 0.0

    sy = np.array([[0, -1j], [1j, 0]], dtype=complex)
    sy_sy = np.kron(sy, sy)

    # Spin-flipped state: rho_tilde = (sy (x) sy) * rho^* * (sy (x) sy)
    rho_tilde = sy_sy @ rho.conj() @ sy_sy

    # R matrix: R = sqrt(sqrt(rho) * rho_tilde * sqrt(rho))
    # Equivalently, the eigenvalues of R are the square roots of the eigenvalues of rho @ rho_tilde
    r_sq = rho @ rho_tilde
    eigvals = la.eigvals(r_sq)
    # Numerical stability: filter real parts of roots
    roots = np.sqrt(np.maximum(np.real(eigvals), 0.0))
    roots = np.sort(roots)[::-1]  # descending order

    c = roots[0] - roots[1] - roots[2] - roots[3]
    return float(max(0.0, min(1.0, c)))


def matrix_sqrt_hermitian(mat: np.ndarray) -> np.ndarray:
    """Computes square root of a positive semi-definite Hermitian matrix using eigendecomposition."""
    eigvals, eigvecs = la.eigh(mat)
    eigvals = np.maximum(eigvals, 0.0)
    sqrt_vals = np.sqrt(eigvals)
    return eigvecs @ np.diag(sqrt_vals) @ eigvecs.conj().T


def state_fidelity(rho1: np.ndarray, rho2: np.ndarray) -> float:
    """
    Computes Uhlmann fidelity F(rho1, rho2) = (Tr(sqrt(sqrt(rho1) * rho2 * sqrt(rho1))))^2.
    For pure states |psi1>, |psi2>, F = |<psi1|psi2>|^2.
    Uses hermitian eigendecomposition for numerical stability.
    """
    rho1 = np.asarray(rho1, dtype=complex)
    rho2 = np.asarray(rho2, dtype=complex)

    sqrt_rho1 = matrix_sqrt_hermitian(rho1)
    target = sqrt_rho1 @ rho2 @ sqrt_rho1
    sqrt_target = matrix_sqrt_hermitian(target)
    f = float(np.real(np.trace(sqrt_target)) ** 2)
    return float(max(0.0, min(1.0, f)))


def density_matrix_to_bloch_vector(rho: np.ndarray) -> Tuple[float, float, float]:
    """
    Computes Bloch vector (rx, ry, rz) from a 2x2 single-qubit density matrix:
    rho = 0.5 * (I + rx*X + ry*Y + rz*Z)
    rx = Tr(rho * X)
    ry = Tr(rho * Y)
    rz = Tr(rho * Z)
    """
    rho = np.asarray(rho, dtype=complex)
    rx = float(np.real(np.trace(rho @ SIGMA_X)))
    ry = float(np.real(np.trace(rho @ SIGMA_Y)))
    rz = float(np.real(np.trace(rho @ SIGMA_Z)))
    return (rx, ry, rz)


def chsh_correlation_from_counts(counts: Dict[str, int]) -> Tuple[float, Dict[str, float]]:
    """
    Calculates the correlation E = (N_00 + N_11 - N_01 - N_10) / N_total
    where bit '0' corresponds to eigenvalue +1 and bit '1' corresponds to eigenvalue -1.
    Counts keys are 'q1q0' (Bob, Alice).
    Returns (correlation, normalized_probabilities).
    """
    total = sum(counts.values())
    if total == 0:
        return 0.0, {}

    n00 = counts.get('00', 0)
    n11 = counts.get('11', 0)
    n01 = counts.get('01', 0)
    n10 = counts.get('10', 0)

    correlation = (n00 + n11 - n01 - n10) / total
    probs = {
        '00': n00 / total,
        '01': n01 / total,
        '10': n10 / total,
        '11': n11 / total,
    }
    return float(correlation), probs


def chsh_parameter(e_ab: float, e_ab_prime: float, e_a_prime_b: float, e_a_prime_b_prime: float) -> float:
    """
    CHSH parameter S = E(a, b) - E(a, b') + E(a', b) + E(a', b')
    Classical local realistic bound: |S| <= 2
    Quantum maximum (Tsirelson bound): |S| <= 2*sqrt(2) approx 2.8284
    """
    return float(e_ab - e_ab_prime + e_a_prime_b + e_a_prime_b_prime)


def matrix_to_dict(mat: np.ndarray) -> Dict[str, Any]:
    """Serializes a complex matrix into real, imag, and magnitude arrays for frontend visualization."""
    mat = np.asarray(mat)
    return {
        "rows": mat.shape[0],
        "cols": mat.shape[1],
        "real": np.real(mat).tolist(),
        "imag": np.imag(mat).tolist(),
        "magnitude": np.abs(mat).tolist(),
        "phase": np.angle(mat).tolist()
    }


def statevector_to_dict(sv: np.ndarray) -> List[Dict[str, Any]]:
    """Serializes a statevector into individual component details."""
    sv = np.asarray(sv, dtype=complex).flatten()
    n_qubits = int(np.log2(len(sv)))
    result = []
    for i, amp in enumerate(sv):
        bitstring = format(i, f'0{n_qubits}b')
        result.append({
            "index": i,
            "bitstring": bitstring,
            "real": float(np.real(amp)),
            "imag": float(np.imag(amp)),
            "magnitude": float(np.abs(amp)),
            "probability": float(np.abs(amp) ** 2),
            "phase": float(np.angle(amp))
        })
    return result
