import {
  EntanglementSimulationResponse,
  MeasurementResponse,
  CHSHResponse,
  BellSweepResponse,
} from '../types/quantum';

const API_BASE = '/api';

export async function checkHealth(): Promise<{ status: string; modules: string[] }> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`Health check failed: ${res.statusText}`);
  return res.json();
}

export async function simulateEntanglement(params: {
  state_type: string;
  bell_subtype?: string;
  separable_subtype?: string;
  theta1?: number;
  phi1?: number;
  theta2?: number;
  phi2?: number;
  shots?: number;
}): Promise<EntanglementSimulationResponse> {
  const res = await fetch(`${API_BASE}/entanglement/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Simulation failed');
  }
  return res.json();
}

export async function simulateMeasurement(params: {
  state_type: string;
  bell_subtype?: string;
  basis_q0: string;
  basis_q1: string;
  theta_q0?: number;
  phi_q0?: number;
  theta_q1?: number;
  phi_q1?: number;
  shots?: number;
}): Promise<MeasurementResponse> {
  const res = await fetch(`${API_BASE}/measurement/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Measurement simulation failed');
  }
  return res.json();
}

export async function runCHSHExperiment(params: {
  state: string;
  alice_angle_a: number;
  alice_angle_a_prime: number;
  bob_angle_b: number;
  bob_angle_b_prime: number;
  shots_per_setting: number;
}): Promise<CHSHResponse> {
  const res = await fetch(`${API_BASE}/bell-test/chsh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Bell test failed');
  }
  return res.json();
}

export async function sweepBellCurve(params: {
  state: string;
  alice_fixed_angle: number;
  num_points: number;
  shots: number;
}): Promise<BellSweepResponse> {
  const res = await fetch(`${API_BASE}/bell-test/sweep`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Bell curve sweep failed');
  }
  return res.json();
}
