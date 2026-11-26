import React, { useState, useEffect } from 'react';
import { simulateMeasurement } from '../services/api';
import { MeasurementResponse } from '../types/quantum';
import { CircuitViewer } from '../components/CircuitViewer';
import { ProbabilityHistogram } from '../components/ProbabilityHistogram';
import { BarChart3, ChevronDown, ChevronUp, RefreshCw, ShieldAlert } from 'lucide-react';

const LENS_DESCRIPTIONS: Record<string, string> = {
  Z: 'vertical (0°)',
  X: 'diagonal (45° / X)',
  Y: 'circular (Y)',
  angle: 'a custom angle',
};

export const MeasurementLab: React.FC = () => {
  const [bellSubtype, setBellSubtype] = useState<string>('phi_plus');
  const [basisQ0, setBasisQ0] = useState<string>('Z');
  const [basisQ1, setBasisQ1] = useState<string>('Z');
  const [thetaQ0, setThetaQ0] = useState<number>(0.0);
  const [phiQ0, setPhiQ0] = useState<number>(0.0);
  const [thetaQ1, setThetaQ1] = useState<number>(0.0);
  const [phiQ1, setPhiQ1] = useState<number>(0.0);
  const [shots, setShots] = useState<number>(1024);
  const [showStory, setShowStory] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<MeasurementResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runSimulation = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await simulateMeasurement({
        state_type: 'bell',
        bell_subtype: bellSubtype,
        basis_q0: basisQ0,
        basis_q1: basisQ1,
        theta_q0: thetaQ0,
        phi_q0: phiQ0,
        theta_q1: thetaQ1,
        phi_q1: phiQ1,
        shots,
      });
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Measurement error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [bellSubtype, basisQ0, basisQ1, shots]);

  const buildNarrative = () => {
    if (!data) return null;
    const counts = data.simulation.counts;
    const total = data.simulation.shots;
    const c00 = counts['00'] || 0;
    const c01 = counts['01'] || 0;
    const c10 = counts['10'] || 0;
    const c11 = counts['11'] || 0;
    const agreePct = ((c00 + c11) / total) * 100;
    const disagreePct = ((c01 + c10) / total) * 100;

    const aliceDesc = LENS_DESCRIPTIONS[basisQ0] || basisQ0;
    const bobDesc = LENS_DESCRIPTIONS[basisQ1] || basisQ1;

    if (basisQ0 === basisQ1 && basisQ0 !== 'angle') {
      const strongMatch = agreePct > 85 || disagreePct > 85;
      if (strongMatch) {
        const typeText = agreePct > 85 ? 'agreed' : 'disagreed';
        const pct = Math.max(agreePct, disagreePct).toFixed(1);
        return {
          headline: `Both lenses aligned (${aliceDesc}) — ${pct}% ${typeText === 'agreed' ? 'agreement' : 'opposition'}.`,
          body: `When Alice and Bob tilt their sunglasses to the same angle, the link holds completely.`,
        };
      }
    }

    if (basisQ0 !== basisQ1 && basisQ0 !== 'angle' && basisQ1 !== 'angle') {
      return {
        headline: `Crossed lenses — ${agreePct.toFixed(1)}% agreement (50/50).`,
        body: `Alice's lens is ${aliceDesc} while Bob's is ${bobDesc}. At perpendicular angles, knowing Alice's result tells you nothing about Bob's.`,
      };
    }

    return {
      headline: `Custom tilt — ${agreePct.toFixed(1)}% agreement.`,
      body: `Alice's lens is at ${aliceDesc} and Bob's is at ${bobDesc}. As you rotate the angle between lenses, agreement smoothly shifts between 100% and 50%.`,
    };
  };

  const narrative = buildNarrative();

  return (
    <div className="flex flex-col gap-7">
      <div className="border-b border-[#EBE3D5]/12 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D4A853] block mb-2">
            02 / Measurement
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl text-[#EBE3D5] leading-none">
            Tilt the Lens
          </h1>
          <p className="text-xs sm:text-sm text-[#9E9587] mt-3 max-w-xl leading-relaxed">
            Rotate Alice and Bob&apos;s polarized sunglasses and watch how their agreement rate changes with angle.
          </p>
        </div>

        <button
          onClick={runSimulation}
          disabled={loading}
          className="px-5 py-2.5 bg-[#D4A853] text-[#111110] font-mono text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#EBE3D5] transition-colors inline-flex items-center gap-2 shrink-0 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Run Shots</span>
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        <button
          type="button"
          onClick={() => setShowStory((prev) => !prev)}
          className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-[#1E1C19] transition-colors cursor-pointer"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853]">
            Why does tilting change the match?
          </span>
          {showStory ? (
            <ChevronUp className="w-4 h-4 text-[#9E9587]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#9E9587]" />
          )}
        </button>

        {showStory && (
          <div className="px-5 pb-4 pt-2 border-t border-[#EBE3D5]/10 text-xs sm:text-sm text-[#9E9587] leading-relaxed">
            Each lens still passes or blocks 50/50. Only the <span className="text-[#EBE3D5]">angle between</span> the two lenses decides how often they agree: 100% when aligned, 50% when crossed, and smooth in between.
          </div>
        )}
      </div>

      <div className="glass-panel p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9E9587]">
              Photon Pair
            </label>
            <select
              value={bellSubtype}
              onChange={(e) => setBellSubtype(e.target.value)}
              className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
            >
              <option value="phi_plus">Matching Pair |Φ⁺⟩</option>
              <option value="psi_minus">Opposite Pair |Ψ⁻⟩ (Singlet)</option>
              <option value="phi_minus">Matching (Alt Phase) |Φ⁻⟩</option>
              <option value="psi_plus">Opposite Pair |Ψ⁺⟩</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#D4A853]">
              Alice&apos;s Lens
            </label>
            <select
              value={basisQ0}
              onChange={(e) => setBasisQ0(e.target.value)}
              className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
            >
              <option value="Z">Vertical (Z basis)</option>
              <option value="X">Diagonal (X basis)</option>
              <option value="Y">Circular (Y basis)</option>
              <option value="angle">Custom Angle (θ, φ)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#EBE3D5]">
              Bob&apos;s Lens
            </label>
            <select
              value={basisQ1}
              onChange={(e) => setBasisQ1(e.target.value)}
              className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
            >
              <option value="Z">Vertical (Z basis)</option>
              <option value="X">Diagonal (X basis)</option>
              <option value="Y">Circular (Y basis)</option>
              <option value="angle">Custom Angle (θ, φ)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9E9587]">
              Shots
            </label>
            <select
              value={shots}
              onChange={(e) => setShots(parseInt(e.target.value))}
              className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
            >
              <option value="500">500 Shots</option>
              <option value="1024">1,024 Shots</option>
              <option value="4096">4,096 Shots</option>
              <option value="10000">10,000 Shots</option>
            </select>
          </div>
        </div>

        {(basisQ0 === 'angle' || basisQ1 === 'angle') && (
          <div className="mt-4 p-4 bg-[#111110] border border-[#EBE3D5]/10 grid grid-cols-1 md:grid-cols-2 gap-4">
            {basisQ0 === 'angle' && (
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4A853]">
                  Alice&apos;s Lens Angle
                </span>
                <div className="flex items-center justify-between text-xs text-[#9E9587] font-mono">
                  <span>θ: {(thetaQ0 * (180 / Math.PI)).toFixed(1)}°</span>
                  <span>φ: {(phiQ0 * (180 / Math.PI)).toFixed(1)}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.PI}
                  step={0.05}
                  value={thetaQ0}
                  onChange={(e) => setThetaQ0(parseFloat(e.target.value))}
                  className="accent-[#D4A853]"
                />
                <input
                  type="range"
                  min={0}
                  max={2 * Math.PI}
                  step={0.05}
                  value={phiQ0}
                  onChange={(e) => setPhiQ0(parseFloat(e.target.value))}
                  className="accent-[#EBE3D5]"
                />
              </div>
            )}

            {basisQ1 === 'angle' && (
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#EBE3D5]">
                  Bob&apos;s Lens Angle
                </span>
                <div className="flex items-center justify-between text-xs text-[#9E9587] font-mono">
                  <span>θ: {(thetaQ1 * (180 / Math.PI)).toFixed(1)}°</span>
                  <span>φ: {(phiQ1 * (180 / Math.PI)).toFixed(1)}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.PI}
                  step={0.05}
                  value={thetaQ1}
                  onChange={(e) => setThetaQ1(parseFloat(e.target.value))}
                  className="accent-[#D4A853]"
                />
                <input
                  type="range"
                  min={0}
                  max={2 * Math.PI}
                  step={0.05}
                  value={phiQ1}
                  onChange={(e) => setPhiQ1(parseFloat(e.target.value))}
                  className="accent-[#EBE3D5]"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-[#C9644A]/10 border border-[#C9644A]/40 text-[#E08A73] text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {data && (
        <div className="flex flex-col gap-6">
          {narrative && (
            <div className="glass-panel-glow p-5">
              <h3 className="font-serif-display text-2xl text-[#EBE3D5]">{narrative.headline}</h3>
              <p className="text-xs sm:text-sm text-[#9E9587] leading-relaxed mt-1">{narrative.body}</p>
            </div>
          )}

          <div className="glass-panel p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-[#EBE3D5]/10 pb-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#D4A853]" />
                <h3 className="text-sm font-semibold text-[#EBE3D5]">
                  Observed vs Predicted Outcomes
                </h3>
              </div>
              <span className="text-xs font-mono text-[#9E9587]">Born Rule</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#EBE3D5]/10 text-[#9E9587]">
                    <th className="py-2 px-3">Outcome (Bob, Alice)</th>
                    <th className="py-2 px-3">Counts</th>
                    <th className="py-2 px-3">Observed</th>
                    <th className="py-2 px-3">Predicted</th>
                    <th className="py-2 px-3">Match</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE3D5]/8">
                  {data.comparison.map((item) => (
                    <tr key={item.bitstring} className="hover:bg-[#111110]/60">
                      <td className="py-2.5 px-3 font-bold text-[#D4A853]">
                        |{item.bitstring}⟩
                      </td>
                      <td className="py-2.5 px-3 text-[#EBE3D5]">
                        {item.simulated_count.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-[#D4A853] font-semibold">
                        {(item.simulated_prob * 100).toFixed(2)}%
                      </td>
                      <td className="py-2.5 px-3 text-[#EBE3D5]/80 font-semibold">
                        {(item.theoretical_prob * 100).toFixed(2)}%
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 text-[11px] font-bold border ${
                            item.absolute_error < 0.03
                              ? 'bg-[#7D9B76]/15 text-[#A3C29B] border-[#7D9B76]/40'
                              : 'bg-[#D4A853]/15 text-[#D4A853] border-[#D4A853]/40'
                          }`}
                        >
                          {(100 - item.absolute_error * 100).toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-4">
            <div className="h-px flex-1 bg-[#EBE3D5]/12" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9E9587]">
              Behind the Screen &mdash; Circuit &amp; Distribution
            </span>
            <div className="h-px flex-1 bg-[#EBE3D5]/12" />
          </div>

          <CircuitViewer circuit={data.circuit} title="Measurement Circuit" />

          <ProbabilityHistogram
            counts={data.simulation.counts}
            probabilities={data.simulation.probabilities}
            theoreticalProbs={data.comparison.reduce((acc, c) => {
              acc[c.bitstring] = c.theoretical_prob;
              return acc;
            }, {} as Record<string, number>)}
            shots={data.simulation.shots}
            title="Simulated vs Predicted Outcomes"
          />
        </div>
      )}
    </div>
  );
};
