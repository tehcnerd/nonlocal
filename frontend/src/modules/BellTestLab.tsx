import React, { useState, useEffect, useRef } from 'react';
import { runCHSHExperiment, sweepBellCurve } from '../services/api';
import { CHSHResponse, BellSweepResponse } from '../types/quantum';
import { ChevronDown, ChevronUp, RefreshCw, Scale, ShieldAlert, ShieldCheck, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';

export const BellTestLab: React.FC = () => {
  const [state, setState] = useState<string>('phi_plus');
  const [preset, setPreset] = useState<string>('optimal');

  const [angleA, setAngleA] = useState<number>(0.0);
  const [angleAPrime, setAngleAPrime] = useState<number>(Math.PI / 2);
  const [angleB, setAngleB] = useState<number>(Math.PI / 4);
  const [angleBPrime, setAngleBPrime] = useState<number>((3 * Math.PI) / 4);

  const [shots, setShots] = useState<number>(2048);
  const [showStory, setShowStory] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [chshData, setChshData] = useState<CHSHResponse | null>(null);
  const [sweepData, setSweepData] = useState<BellSweepResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const applyPreset = (p: string) => {
    setPreset(p);
    if (p === 'optimal') {
      setAngleA(0.0);
      setAngleAPrime(Math.PI / 2);
      setAngleB(Math.PI / 4);
      setAngleBPrime((3 * Math.PI) / 4);
    } else if (p === 'standard_chsh') {
      setAngleA(0.0);
      setAngleAPrime(Math.PI / 4);
      setAngleB(Math.PI / 8);
      setAngleBPrime((3 * Math.PI) / 8);
    } else if (p === 'classical') {
      setAngleA(0.0);
      setAngleAPrime(Math.PI / 2);
      setAngleB(0.0);
      setAngleBPrime(Math.PI / 2);
    }
  };

  const executeExperiment = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resChsh, resSweep] = await Promise.all([
        runCHSHExperiment({
          state,
          alice_angle_a: angleA,
          alice_angle_a_prime: angleAPrime,
          bob_angle_b: angleB,
          bob_angle_b_prime: angleBPrime,
          shots_per_setting: shots,
        }),
        sweepBellCurve({
          state,
          alice_fixed_angle: angleA,
          num_points: 60,
          shots: 1024,
        }),
      ]);

      setChshData(resChsh);
      setSweepData(resSweep);

      if (resChsh.chsh_result.violation_detected) {
        confetti({
          particleCount: 45,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#D4A853', '#EBE3D5', '#C9644A'],
        });
      }
    } catch (err: any) {
      setError(err.message || 'CHSH Experiment failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    executeExperiment();
  }, [state, angleA, angleAPrime, angleB, angleBPrime, shots]);

  useEffect(() => {
    if (!sweepData || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const padL = 50;
    const padR = 20;
    const padT = 30;
    const padB = 40;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    ctx.clearRect(0, 0, width, height);

    const mapX = (deg: number) => padL + (deg / 360) * plotW;
    const mapY = (corr: number) => padT + ((1 - corr) / 2) * plotH;

    const zeroY = mapY(0);
    ctx.beginPath();
    ctx.moveTo(padL, zeroY);
    ctx.lineTo(width - padR, zeroY);
    ctx.strokeStyle = 'rgba(235, 227, 213, 0.2)';
    ctx.stroke();

    [-1, -0.5, 0, 0.5, 1].forEach((v) => {
      const y = mapY(v);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(width - padR, y);
      ctx.strokeStyle = 'rgba(235, 227, 213, 0.06)';
      ctx.stroke();

      ctx.fillStyle = '#9E9587';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(v.toFixed(1), padL - 32, y + 3);
    });

    [0, 90, 180, 270, 360].forEach((deg) => {
      const x = mapX(deg);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, height - padB);
      ctx.strokeStyle = 'rgba(235, 227, 213, 0.06)';
      ctx.stroke();

      ctx.fillStyle = '#9E9587';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`${deg}°`, x - 10, height - padB + 16);
    });

    ctx.beginPath();
    sweepData.points.forEach((pt, idx) => {
      const x = mapX(pt.bob_angle_deg);
      const y = mapY(pt.classical_limit_correlation);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#C9644A';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    sweepData.points.forEach((pt, idx) => {
      const x = mapX(pt.bob_angle_deg);
      const y = mapY(pt.theoretical_correlation);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#D4A853';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    sweepData.points.forEach((pt) => {
      const x = mapX(pt.bob_angle_deg);
      const y = mapY(pt.simulated_correlation);
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, 2 * Math.PI);
      ctx.fillStyle = '#EBE3D5';
      ctx.fill();
    });

    ctx.fillStyle = '#D4A853';
    ctx.fillRect(width - 250, 10, 12, 3);
    ctx.fillStyle = '#EBE3D5';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('Quantum Lenses: cos(θ_A - θ_B)', width - 232, 14);

    ctx.fillStyle = '#C9644A';
    ctx.fillRect(width - 250, 22, 12, 2);
    ctx.fillText('Pre-Planned Classical Limit', width - 232, 26);
  }, [sweepData]);

  const settingLabels: Record<string, string> = {
    E_ab: 'Pair 1: a, b',
    E_ab_prime: "Pair 2: a, b'",
    E_a_prime_b: "Pair 3: a', b",
    E_a_prime_b_prime: "Pair 4: a', b'",
  };

  // Convert CHSH S in [-4, 4] to win/agreement rate: (4 + |S|) / 8 * 100
  const winRatePct = chshData
    ? (((4 + Math.abs(chshData.chsh_result.S_simulated)) / 8) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="flex flex-col gap-7">
      <div className="border-b border-[#EBE3D5]/12 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9644A] block mb-2">
            03 / Bell Test (CHSH)
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl text-[#EBE3D5] leading-none">
            The Scoreboard
          </h1>
          <p className="text-xs sm:text-sm text-[#9E9587] mt-3 max-w-xl leading-relaxed">
            Test 4 lens-angle pairs. Pre-programmed photons max out at 75.0% (S = 2.0). Entangled photons reach 85.4% (S = 2.83).
          </p>
        </div>

        <button
          onClick={executeExperiment}
          disabled={loading}
          className="px-5 py-2.5 bg-[#D4A853] text-[#111110] font-mono text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#EBE3D5] transition-colors inline-flex items-center gap-2 shrink-0 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Run Bell Test</span>
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        <button
          type="button"
          onClick={() => setShowStory((prev) => !prev)}
          className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-[#1E1C19] transition-colors cursor-pointer"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853]">
            Why 75% is the ceiling
          </span>
          {showStory ? (
            <ChevronUp className="w-4 h-4 text-[#9E9587]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#9E9587]" />
          )}
        </button>

        {showStory && (
          <div className="px-5 pb-4 pt-2 border-t border-[#EBE3D5]/10 text-xs sm:text-sm text-[#9E9587] leading-relaxed">
            If photons carried secret instructions (&ldquo;pass at 0°, block at 45°&rdquo;), any cheat sheet can satisfy at most 3 of 4 angle combinations (75%, S ≤ 2.0). Tilted sunglasses follow a smooth cosine curve instead of a straight line, hitting 85.4% (S = 2.83) and proving no preset instructions exist.
          </div>
        )}
      </div>

      <div className="glass-panel p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9E9587]">
              Lens Strategy
            </label>
            <select
              value={preset}
              onChange={(e) => applyPreset(e.target.value)}
              className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
            >
              <option value="optimal">Optimal Quantum (85.4% / S ≈ 2.83)</option>
              <option value="standard_chsh">Standard CHSH (22.5° Steps)</option>
              <option value="classical">Aligned Classical (75.0% / S ≤ 2.0)</option>
              <option value="custom">Custom Angles</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9E9587]">
              Photon Pair
            </label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
            >
              <option value="phi_plus">Matching Pair |Φ⁺⟩</option>
              <option value="psi_minus">Opposite Pair |Ψ⁻⟩ (Singlet)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9E9587]">
              Shots per Pair
            </label>
            <select
              value={shots}
              onChange={(e) => setShots(parseInt(e.target.value))}
              className="px-3 py-2.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-xs text-[#EBE3D5] focus:outline-none focus:border-[#D4A853]"
            >
              <option value="1024">1,024 Shots</option>
              <option value="2048">2,048 Shots</option>
              <option value="8192">8,192 Shots</option>
            </select>
          </div>

          <div className="p-3 bg-[#111110] border border-[#EBE3D5]/10 flex flex-col justify-center text-xs font-mono">
            <div className="flex justify-between text-[#9E9587]">
              <span>Classical Ceiling:</span>
              <span className="text-[#C9644A] font-bold">75.0% (2.00)</span>
            </div>
            <div className="flex justify-between text-[#9E9587]">
              <span>Quantum Max:</span>
              <span className="text-[#D4A853] font-bold">85.4% (2.83)</span>
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 bg-[#111110] border border-[#EBE3D5]/10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4A853] border-b border-[#EBE3D5]/10 pb-1">
              Alice&apos;s Lens Angles
            </span>
            <div>
              <div className="flex justify-between text-xs text-[#9E9587] mb-1 font-mono">
                <span>a:</span>
                <span className="text-[#D4A853]">{(angleA * (180 / Math.PI)).toFixed(1)}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.PI}
                step={0.02}
                value={angleA}
                onChange={(e) => {
                  setAngleA(parseFloat(e.target.value));
                  setPreset('custom');
                }}
                className="w-full accent-[#D4A853]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-[#9E9587] mb-1 font-mono">
                <span>a&apos;:</span>
                <span className="text-[#D4A853]">{(angleAPrime * (180 / Math.PI)).toFixed(1)}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.PI}
                step={0.02}
                value={angleAPrime}
                onChange={(e) => {
                  setAngleAPrime(parseFloat(e.target.value));
                  setPreset('custom');
                }}
                className="w-full accent-[#D4A853]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#EBE3D5] border-b border-[#EBE3D5]/10 pb-1">
              Bob&apos;s Lens Angles
            </span>
            <div>
              <div className="flex justify-between text-xs text-[#9E9587] mb-1 font-mono">
                <span>b:</span>
                <span className="text-[#EBE3D5]">{(angleB * (180 / Math.PI)).toFixed(1)}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.PI}
                step={0.02}
                value={angleB}
                onChange={(e) => {
                  setAngleB(parseFloat(e.target.value));
                  setPreset('custom');
                }}
                className="w-full accent-[#EBE3D5]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-[#9E9587] mb-1 font-mono">
                <span>b&apos;:</span>
                <span className="text-[#EBE3D5]">{(angleBPrime * (180 / Math.PI)).toFixed(1)}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.PI}
                step={0.02}
                value={angleBPrime}
                onChange={(e) => {
                  setAngleBPrime(parseFloat(e.target.value));
                  setPreset('custom');
                }}
                className="w-full accent-[#EBE3D5]"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-[#C9644A]/10 border border-[#C9644A]/40 text-[#E08A73] text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {chshData && (
        <div
          className={`p-6 border flex flex-col md:flex-row md:items-center justify-between gap-6 ${
            chshData.chsh_result.violation_detected
              ? 'glass-panel-glow'
              : 'glass-panel border-[#C9644A]/40'
          }`}
        >
          <div className="flex items-start gap-4">
            {chshData.chsh_result.violation_detected ? (
              <div className="p-3 bg-[#111110] text-[#D4A853] border border-[#D4A853]/40 shrink-0">
                <Zap className="w-5 h-5" />
              </div>
            ) : (
              <div className="p-3 bg-[#111110] text-[#C9644A] border border-[#C9644A]/40 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3 className="font-serif-display text-2xl sm:text-3xl text-[#EBE3D5]">
                {chshData.chsh_result.violation_detected
                  ? 'Nonlocality Proved'
                  : 'Within Classical Ceiling'}
              </h3>
              <p className="text-xs sm:text-sm text-[#9E9587] mt-1 leading-relaxed">
                {chshData.chsh_result.violation_detected
                  ? `Your lenses coordinated ${winRatePct}% of the time (S = ${chshData.chsh_result.S_simulated.toFixed(
                      3
                    )}), breaking the 75.0% classical limit. No pre-planned photon instructions could achieve this.`
                  : `Your lenses coordinated ${winRatePct}% of the time (S = ${chshData.chsh_result.S_simulated.toFixed(
                      3
                    )}), within the 75.0% classical limit. Try Optimal Quantum angles to break 75%.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 font-mono shrink-0">
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#9E9587] block">
                Win Rate
              </span>
              <span
                className={`text-3xl font-black ${
                  chshData.chsh_result.violation_detected ? 'text-[#D4A853]' : 'text-[#C9644A]'
                }`}
              >
                {winRatePct}%
              </span>
            </div>
            <div className="text-right border-l border-[#EBE3D5]/12 pl-6">
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#9E9587] block">
                Score (S)
              </span>
              <span className="text-2xl font-bold text-[#EBE3D5]">
                {chshData.chsh_result.S_simulated.toFixed(3)}
              </span>
            </div>
          </div>
        </div>
      )}

      {chshData && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(chshData.sub_experiments).map(([key, exp]) => {
            const isNegativeInFormula = key === 'E_ab_prime';
            return (
              <div key={key} className="glass-panel p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-[#EBE3D5]/10 pb-1.5">
                  <span className="text-xs font-semibold text-[#D4A853]">
                    {settingLabels[key] || key}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#111110] text-[#9E9587] border border-[#EBE3D5]/10">
                    {isNegativeInFormula ? '− in S' : '+ in S'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#9E9587]">Angles:</span>
                  <span className="font-mono text-[#EBE3D5]">
                    {exp.angle_a_deg.toFixed(1)}°, {exp.angle_b_deg.toFixed(1)}°
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#9E9587]">Observed E:</span>
                  <span className="font-mono font-bold text-[#D4A853]">
                    {exp.simulated_correlation.toFixed(4)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#9E9587]">Predicted E:</span>
                  <span className="font-mono text-[#EBE3D5]/80">
                    {exp.theoretical_correlation.toFixed(4)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-3 pt-4">
        <div className="h-px flex-1 bg-[#EBE3D5]/12" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9E9587]">
          Behind the Screen &mdash; Correlation Curve
        </span>
        <div className="h-px flex-1 bg-[#EBE3D5]/12" />
      </div>

      <div className="glass-panel p-4 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EBE3D5]/10 pb-2">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#D4A853]" />
            <h3 className="text-sm font-semibold text-[#EBE3D5]">
              Quantum Lenses vs Classical Limit
            </h3>
          </div>
          <span className="text-xs font-mono text-[#9E9587]">
            Sweeping Bob&apos;s lens θ_B [0° → 360°]
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <canvas
            ref={canvasRef}
            width={800}
            height={320}
            className="w-full h-80 bg-[#111110] border border-[#EBE3D5]/10"
          />
        </div>
      </div>
    </div>
  );
};
