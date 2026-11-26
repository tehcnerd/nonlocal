import React, { useState, useEffect } from 'react';
import { simulateEntanglement } from '../services/api';
import { EntanglementSimulationResponse } from '../types/quantum';
import { PhotonLensAnimation } from '../components/PhotonLensAnimation';
import { CircuitViewer } from '../components/CircuitViewer';
import { StatevectorVisualizer } from '../components/StatevectorVisualizer';
import { DensityMatrixViewer } from '../components/DensityMatrixViewer';
import { BlochSphere3D } from '../components/BlochSphere3D';
import { ProbabilityHistogram } from '../components/ProbabilityHistogram';
import { MathFormula } from '../components/MathFormula';
import { ChevronDown, ChevronUp, RefreshCw, ShieldAlert } from 'lucide-react';

export const EntanglementLab: React.FC = () => {
  const [stateType, setStateType] = useState<'bell' | 'separable'>('bell');
  const [bellSubtype, setBellSubtype] = useState<string>('phi_plus');
  const [separableSubtype, setSeparableSubtype] = useState<string>('zero_zero');
  const [shots, setShots] = useState<number>(1024);
  const [showStory, setShowStory] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<EntanglementSimulationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runSimulation = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await simulateEntanglement({
        state_type: stateType,
        bell_subtype: bellSubtype,
        separable_subtype: separableSubtype,
        shots,
      });
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Simulation error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [stateType, bellSubtype, separableSubtype, shots]);

  const getFormula = () => {
    if (stateType === 'bell') {
      switch (bellSubtype) {
        case 'phi_plus':
          return '\\vert \\Phi^+ \\rangle = \\frac{1}{\\sqrt{2}}(\\vert 00 \\rangle + \\vert 11 \\rangle)';
        case 'phi_minus':
          return '\\vert \\Phi^- \\rangle = \\frac{1}{\\sqrt{2}}(\\vert 00 \\rangle - \\vert 11 \\rangle)';
        case 'psi_plus':
          return '\\vert \\Psi^+ \\rangle = \\frac{1}{\\sqrt{2}}(\\vert 01 \\rangle + \\vert 10 \\rangle)';
        case 'psi_minus':
          return '\\vert \\Psi^- \\rangle = \\frac{1}{\\sqrt{2}}(\\vert 01 \\rangle - \\vert 10 \\rangle)';
      }
    }
    return '\\vert \\psi \\rangle = \\vert \\psi_A \\rangle \\otimes \\vert \\psi_B \\rangle';
  };

  const buildNarrative = () => {
    if (!data) return null;
    const counts = data.simulation.counts;
    const total = data.simulation.shots;
    const c00 = counts['00'] || 0;
    const c01 = counts['01'] || 0;
    const c10 = counts['10'] || 0;
    const c11 = counts['11'] || 0;

    const alicePass = c00 + c10;
    const aliceBlock = c01 + c11;
    const agreed = c00 + c11;
    const disagreed = c01 + c10;
    const agreePct = ((agreed / total) * 100).toFixed(1);

    if (stateType === 'bell') {
      const isOpposite = bellSubtype === 'psi_plus' || bellSubtype === 'psi_minus';
      return {
        headline: isOpposite
          ? 'Opposite-linked photons.'
          : 'Matching-linked photons.',
        body: `In ${total.toLocaleString()} shots, Alice's lens passed ${alicePass.toLocaleString()} and blocked ${aliceBlock.toLocaleString()} (50/50). Yet Alice and Bob ${
          isOpposite ? 'did the opposite' : 'matched'
        } ${
          isOpposite ? disagreed.toLocaleString() : agreed.toLocaleString()
        } times (${
          isOpposite ? (100 - parseFloat(agreePct)).toFixed(1) : agreePct
        }%). Neither photon had a preset polarization before hitting the glass.`,
      };
    }

    return {
      headline: 'Two unlinked photons.',
      body: `In ${total.toLocaleString()} shots, Alice's lens passed ${alicePass.toLocaleString()} and blocked ${aliceBlock.toLocaleString()}, matching Bob ${agreePct}% of the time. Each photon acts independently.`,
    };
  };

  const narrative = buildNarrative();
  const isEntangled = data?.quantum_state.entanglement?.is_entangled ?? false;

  return (
    <div className="flex flex-col gap-7">
      {/* Header */}
      <div className="border-b border-[#EBE3D5]/12 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D4A853] block mb-2">
            01 / Paired Photons
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl text-[#EBE3D5] leading-none">
            Mint the Pair
          </h1>
          <p className="text-xs sm:text-sm text-[#9E9587] mt-3 max-w-xl leading-relaxed">
            Send paired photons to two aligned polarized sunglasses. Watch each lens act 50/50 alone while both stay locked together.
          </p>
        </div>

        <button
          onClick={runSimulation}
          disabled={loading}
          className="px-5 py-2.5 bg-[#D4A853] text-[#111110] font-mono text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#EBE3D5] transition-colors inline-flex items-center gap-2 shrink-0 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Run {shots.toLocaleString()} Shots</span>
        </button>
      </div>

      {/* Collapsible Note */}
      <div className="glass-panel overflow-hidden">
        <button
          type="button"
          onClick={() => setShowStory((prev) => !prev)}
          className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-[#1E1C19] transition-colors cursor-pointer"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853]">
            Why sunglasses?
          </span>
          {showStory ? (
            <ChevronUp className="w-4 h-4 text-[#9E9587]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#9E9587]" />
          )}
        </button>

        {showStory && (
          <div className="px-5 pb-4 pt-2 border-t border-[#EBE3D5]/10 text-xs sm:text-sm text-[#9E9587] leading-relaxed">
            A polarized lens lets a photon <span className="text-[#D4A853]">PASS</span> or{' '}
            <span className="text-[#C9644A]">BLOCK</span>s it. For an entangled pair, each photon hits its lens at random (50/50)—yet both lenses always give the same (or opposite) result.
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="glass-panel p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9E9587]">
              Photon Source
            </label>
            <select
              value={stateType}
              onChange={(e) => setStateType(e.target.value as 'bell' | 'separable')}
              className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
            >
              <option value="bell">Entangled Pair (Linked Photons)</option>
              <option value="separable">Unlinked Pair (Independent Photons)</option>
            </select>
          </div>

          {stateType === 'bell' ? (
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9E9587]">
                Pairing Type
              </label>
              <select
                value={bellSubtype}
                onChange={(e) => setBellSubtype(e.target.value)}
                className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
              >
                <option value="phi_plus">Always Match |Φ⁺⟩</option>
                <option value="phi_minus">Always Match (Alt Phase) |Φ⁻⟩</option>
                <option value="psi_plus">Always Opposite |Ψ⁺⟩</option>
                <option value="psi_minus">Always Opposite (Singlet) |Ψ⁻⟩</option>
              </select>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9E9587]">
                Initial Polarization
              </label>
              <select
                value={separableSubtype}
                onChange={(e) => setSeparableSubtype(e.target.value)}
                className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
              >
                <option value="zero_zero">Both Pass |00⟩</option>
                <option value="zero_one">Alice Pass, Bob Block |01⟩</option>
                <option value="one_zero">Alice Block, Bob Pass |10⟩</option>
                <option value="one_one">Both Block |11⟩</option>
                <option value="plus_plus">Two Independent 50/50 |++⟩</option>
                <option value="plus_minus">Two Independent 50/50 |+−⟩</option>
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9E9587]">
              Shots
            </label>
            <select
              value={shots}
              onChange={(e) => setShots(parseInt(e.target.value))}
              className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
            >
              <option value="512">512 Shots</option>
              <option value="1024">1,024 Shots</option>
              <option value="4096">4,096 Shots</option>
              <option value="10000">10,000 Shots</option>
            </select>
          </div>
        </div>

        <div className="mt-4 p-3.5 bg-[#111110] border border-[#EBE3D5]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9587]">
              State:
            </span>
            <MathFormula math={getFormula()} className="text-base font-semibold" />
            {stateType === 'bell' && (
              <span className="text-xs text-[#9E9587]">
                ({bellSubtype === 'psi_plus' || bellSubtype === 'psi_minus'
                  ? '50% Pass/Block |01⟩ + 50% Block/Pass |10⟩'
                  : '50% Both Pass |00⟩ + 50% Both Block |11⟩'})
              </span>
            )}
          </div>

          {data?.quantum_state.entanglement && (
            <span
              className={`font-mono text-[11px] uppercase tracking-[0.12em] px-2.5 py-1 border ${
                isEntangled
                  ? 'border-[#D4A853]/50 text-[#D4A853] bg-[#D4A853]/10'
                  : 'border-[#EBE3D5]/15 text-[#9E9587] bg-[#181715]'
              }`}
            >
              {isEntangled ? 'Entangled' : 'Unlinked'}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-[#C9644A]/10 border border-[#C9644A]/40 text-[#E08A73] text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {data && (
        <div className="flex flex-col gap-6">
          {/* Live Photon-Lens Animation */}
          <PhotonLensAnimation
            stateType={stateType}
            bellSubtype={bellSubtype}
            separableSubtype={separableSubtype}
            probabilities={data.simulation.probabilities}
          />

          {/* Plain-English Summary */}
          {narrative && (
            <div className={`p-5 border ${isEntangled ? 'glass-panel-glow' : 'glass-panel'}`}>
              <h3 className="font-serif-display text-2xl text-[#EBE3D5]">{narrative.headline}</h3>
              <p className="text-xs sm:text-sm text-[#9E9587] leading-relaxed mt-1">{narrative.body}</p>
            </div>
          )}

          {/* Metrics */}
          {data.quantum_state.entanglement && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel p-4 flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9587]">
                  Link Strength
                </span>
                <span className="text-2xl font-bold font-mono text-[#D4A853]">
                  {data.quantum_state.entanglement.concurrence.toFixed(4)}
                </span>
                <span className="text-xs text-[#9E9587] leading-snug">
                  {data.quantum_state.entanglement.concurrence > 0.99
                    ? '1.0 = Perfectly linked pair.'
                    : '0.0 = Independent photons.'}
                </span>
              </div>

              <div className="glass-panel p-4 flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9587]">
                  Single-Lens Randomness
                </span>
                <span className="text-2xl font-bold font-mono text-[#EBE3D5]">
                  {data.quantum_state.entanglement.von_neumann_entropy.toFixed(4)}{' '}
                  <span className="text-xs text-[#9E9587]">bits</span>
                </span>
                <span className="text-xs text-[#9E9587] leading-snug">
                  {data.quantum_state.entanglement.von_neumann_entropy > 0.99
                    ? 'One lens alone is pure 50/50.'
                    : 'One lens has a fixed state.'}
                </span>
              </div>

              <div className="glass-panel p-4 flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9587]">
                  Pair Purity
                </span>
                <span className="text-2xl font-bold font-mono text-[#7D9B76]">
                  {data.quantum_state.purity.toFixed(4)}
                </span>
                <span className="text-xs text-[#9E9587] leading-snug">
                  The two-photon pair is a clean quantum state.
                </span>
              </div>

              <div className="glass-panel p-4 flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9587]">
                  Alice&apos;s Lens Alone
                </span>
                <span className="text-2xl font-bold font-mono text-[#C9644A]">
                  {data.quantum_state.subsystems?.qubit_0_alice.purity.toFixed(4)}
                </span>
                <span className="text-xs text-[#9E9587] leading-snug">
                  {(data.quantum_state.subsystems?.qubit_0_alice.purity ?? 1) < 0.6
                    ? '0.5 = Completely uncertain alone.'
                    : '1.0 = Definite on its own.'}
                </span>
              </div>
            </div>
          )}

          {/* Behind the Screen */}
          <div className="flex items-center gap-3 pt-4">
            <div className="h-px flex-1 bg-[#EBE3D5]/12" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9E9587]">
              Behind the Screen &mdash; Circuit &amp; Quantum State
            </span>
            <div className="h-px flex-1 bg-[#EBE3D5]/12" />
          </div>

          <CircuitViewer circuit={data.circuit} title="Quantum Circuit" />

          <StatevectorVisualizer
            statevector={data.quantum_state.statevector}
            title="Joint State Amplitudes |ψ⟩"
          />

          {data.quantum_state.subsystems && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BlochSphere3D
                vector={data.quantum_state.subsystems.qubit_0_alice.bloch_vector}
                title="Alice's Photon"
                qubitName="Alice"
              />
              <BlochSphere3D
                vector={data.quantum_state.subsystems.qubit_1_bob.bloch_vector}
                title="Bob's Photon"
                qubitName="Bob"
              />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DensityMatrixViewer
              matrix={data.quantum_state.density_matrix}
              title="Density Matrix ρ"
              purity={data.quantum_state.purity}
            />
            <ProbabilityHistogram
              counts={data.simulation.counts}
              probabilities={data.simulation.probabilities}
              shots={data.simulation.shots}
              title="Shot Outcomes (Qiskit Aer)"
            />
          </div>
        </div>
      )}
    </div>
  );
};
