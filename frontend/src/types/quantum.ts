export interface ComplexNumber {
  real: number;
  imag: number;
}

export interface StatevectorComponent {
  index: number;
  bitstring: string;
  real: number;
  imag: number;
  magnitude: number;
  probability: number;
  phase: number;
}

export interface DensityMatrixData {
  rows: number;
  cols: number;
  real: number[][];
  imag: number[][];
  magnitude: number[][];
  phase: number[][];
}

export interface BlochVector {
  x: number;
  y: number;
  z: number;
}

export interface SubsystemMetrics {
  density_matrix?: DensityMatrixData;
  purity: number;
  entropy: number;
  bloch_vector: BlochVector;
}

export interface EntanglementMetrics {
  concurrence: number;
  von_neumann_entropy: number;
  is_entangled: boolean;
  classification: string;
  quantum_mutual_information?: number;
}

export interface CircuitGate {
  name: string;
  qubits: number[];
  params: number[];
}

export interface CircuitInfo {
  text: string;
  num_qubits: number;
  gates: CircuitGate[];
}

export interface QuantumStateAnalysis {
  num_qubits: number;
  statevector: StatevectorComponent[] | null;
  density_matrix: DensityMatrixData;
  purity: number;
  is_pure?: boolean;
  subsystems?: {
    qubit_0_alice: SubsystemMetrics;
    qubit_1_bob: SubsystemMetrics;
  };
  entanglement?: EntanglementMetrics;
}

export interface SimulationResults {
  shots: number;
  counts: Record<string, number>;
  probabilities: Record<string, number>;
}

export interface EntanglementSimulationResponse {
  success: boolean;
  state_type: string;
  circuit: CircuitInfo;
  quantum_state: QuantumStateAnalysis;
  simulation: SimulationResults;
}

export interface MeasurementComparisonItem {
  bitstring: string;
  theoretical_prob: number;
  simulated_prob: number;
  simulated_count: number;
  absolute_error: number;
  relative_error_pct: number;
}

export interface MeasurementResponse {
  success: boolean;
  pre_measurement_state: QuantumStateAnalysis;
  rotated_state: QuantumStateAnalysis;
  circuit: CircuitInfo;
  measurement_settings: {
    q0: { basis: string; theta: number; phi: number };
    q1: { basis: string; theta: number; phi: number };
    shots: number;
  };
  comparison: MeasurementComparisonItem[];
  simulation: SimulationResults;
}

export interface SubExperimentResult {
  angle_a: number;
  angle_b: number;
  angle_a_deg: number;
  angle_b_deg: number;
  counts: Record<string, number>;
  simulated_correlation: number;
  theoretical_correlation: number;
  probabilities: Record<string, number>;
}

export interface CHSHResponse {
  success: boolean;
  state: string;
  settings: {
    alice: { a_rad: number; a_deg: number; a_prime_rad: number; a_prime_deg: number };
    bob: { b_rad: number; b_deg: number; b_prime_rad: number; b_prime_deg: number };
  };
  sub_experiments: {
    E_ab: SubExperimentResult;
    E_ab_prime: SubExperimentResult;
    E_a_prime_b: SubExperimentResult;
    E_a_prime_b_prime: SubExperimentResult;
  };
  chsh_result: {
    S_simulated: number;
    S_theoretical: number;
    classical_bound: number;
    tsirelson_bound: number;
    violation_detected: boolean;
    violation_amount: number;
    quantum_percentage_of_max: number;
  };
}

export interface BellSweepPoint {
  bob_angle_rad: number;
  bob_angle_deg: number;
  delta_angle_deg: number;
  simulated_correlation: number;
  theoretical_correlation: number;
  classical_limit_correlation: number;
}

export interface BellSweepResponse {
  success: boolean;
  state: string;
  alice_fixed_angle: number;
  points: BellSweepPoint[];
}

export interface DecoherenceResponse {
  success: boolean;
  state: string;
  noise_type: string;
  noise_rate: number;
  metrics: {
    fidelity: number;
    concurrence: number;
    purity: number;
    von_neumann_entropy: number;
    coherence_retention_pct: number;
    is_entangled: boolean;
  };
  subsystems: {
    qubit_0_alice: SubsystemMetrics;
    qubit_1_bob: SubsystemMetrics;
  };
  density_matrix_ideal: DensityMatrixData;
  density_matrix_noisy: DensityMatrixData;
  simulation: SimulationResults;
}

export interface DecoherenceCurvePoint {
  noise_rate: number;
  fidelity: number;
  concurrence: number;
  purity: number;
  entropy: number;
}

export interface DecoherenceSweepResponse {
  success: boolean;
  state: string;
  noise_type: string;
  curve: DecoherenceCurvePoint[];
}

export interface StateExplorerResponse {
  success: boolean;
  preset: string;
  circuit?: CircuitInfo;
  data: QuantumStateAnalysis;
}
