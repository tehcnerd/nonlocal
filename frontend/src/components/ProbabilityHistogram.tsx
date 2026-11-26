import React from 'react';
import { BarChart2 } from 'lucide-react';

interface ProbabilityHistogramProps {
  counts: Record<string, number>;
  probabilities: Record<string, number>;
  theoreticalProbs?: Record<string, number>;
  shots: number;
  title?: string;
}

export const ProbabilityHistogram: React.FC<ProbabilityHistogramProps> = ({
  counts,
  probabilities,
  theoreticalProbs,
  shots,
  title = "Measurement Probability Distribution",
}) => {
  const bitstrings = Object.keys(probabilities).sort();

  return (
    <div className="glass-panel p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-[#EBE3D5]/10 pb-2">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-[#D4A853]" />
          <h3 className="text-sm font-semibold text-[#EBE3D5]">{title}</h3>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/10 text-[#9E9587]">
          Total Flips: {shots.toLocaleString()}
        </span>
      </div>

      <div className="flex flex-col gap-3 pt-1">
        {bitstrings.map((bs) => {
          const simProb = probabilities[bs] || 0.0;
          const count = counts[bs] || 0;
          const theoProb = theoreticalProbs ? theoreticalProbs[bs] || 0.0 : null;

          return (
            <div key={bs} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-[#D4A853]">|{bs}⟩</span>
                <div className="flex items-center gap-3">
                  <span className="text-[#9E9587]">
                    Counts: <strong className="text-[#EBE3D5]">{count}</strong>
                  </span>
                  <span className="text-[#D4A853] font-semibold">
                    Sim: {(simProb * 100).toFixed(2)}%
                  </span>
                  {theoProb !== null && (
                    <span className="text-[#EBE3D5]/70">
                      Theo: {(theoProb * 100).toFixed(2)}%
                    </span>
                  )}
                </div>
              </div>

              <div className="relative w-full h-3 rounded-sm bg-[#111110] border border-[#EBE3D5]/10 overflow-hidden flex items-center">
                {theoProb !== null && (
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#EBE3D5] z-20"
                    style={{ left: `${Math.min(100, theoProb * 100)}%` }}
                    title={`Theoretical: ${(theoProb * 100).toFixed(2)}%`}
                  />
                )}

                <div
                  className="h-full bg-[#D4A853] transition-all duration-500 z-10 opacity-90"
                  style={{ width: `${Math.min(100, simProb * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {theoreticalProbs && (
        <div className="flex items-center gap-4 text-[11px] text-[#9E9587] pt-2 border-t border-[#EBE3D5]/10">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-2 rounded-sm bg-[#D4A853]" />
            <span>Simulated (Qiskit Aer)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1 h-3 bg-[#EBE3D5]" />
            <span>Theoretical |⟨ψ|i⟩|²</span>
          </div>
        </div>
      )}
    </div>
  );
};
