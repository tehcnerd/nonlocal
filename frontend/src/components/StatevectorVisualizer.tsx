import React from 'react';
import { StatevectorComponent } from '../types/quantum';
import { BarChart3, Sparkles } from 'lucide-react';

interface StatevectorVisualizerProps {
  statevector: StatevectorComponent[] | null;
  title?: string;
}

export const StatevectorVisualizer: React.FC<StatevectorVisualizerProps> = ({
  statevector,
  title = "Quantum Statevector |ψ⟩",
}) => {
  if (!statevector || statevector.length === 0) {
    return (
      <div className="glass-panel p-4 flex flex-col items-center justify-center text-[#9E9587] py-8">
        <Sparkles className="w-8 h-8 text-[#9E9587]/40 mb-2" />
        <p className="text-sm">Statevector representation not applicable (mixed quantum state).</p>
        <p className="text-xs text-[#9E9587]/70">Examine the Density Matrix for statistical mixture representation.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-[#EBE3D5]/10 pb-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#D4A853]" />
          <h3 className="text-sm font-semibold text-[#EBE3D5]">{title}</h3>
        </div>
        <span className="text-xs font-mono text-[#9E9587]">
          Hilbert Space Dim: {statevector.length}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {statevector.map((comp) => {
          const probPercent = (comp.probability * 100).toFixed(1);
          const phaseDeg = (comp.phase * (180 / Math.PI)).toFixed(1);
          const isActive = comp.probability > 0.001;

          return (
            <div
              key={comp.index}
              className={`p-3 rounded-sm border transition-all ${
                isActive
                  ? 'bg-[#111110] border-[#D4A853]/40'
                  : 'bg-[#111110]/50 border-[#EBE3D5]/10 opacity-45'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-sm font-bold text-[#D4A853]">
                  |{comp.bitstring}⟩
                </span>
                <span className="text-xs font-mono text-[#EBE3D5]">
                  {probPercent}%
                </span>
              </div>

              <div className="w-full h-1.5 rounded-sm bg-[#24221F] overflow-hidden mb-2">
                <div
                  className="h-full bg-[#D4A853] transition-all duration-500"
                  style={{ width: `${comp.probability * 100}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-[#9E9587] pt-1 border-t border-[#EBE3D5]/10">
                <div className="flex flex-col">
                  <span>Re: {comp.real.toFixed(3)}</span>
                  <span>Im: {comp.imag.toFixed(3)}</span>
                </div>

                <div className="flex items-center gap-1.5" title={`Phase: ${phaseDeg}° (${comp.phase.toFixed(2)} rad)`}>
                  <div className="relative w-6 h-6 rounded-full border border-[#EBE3D5]/20 bg-[#181715] flex items-center justify-center">
                    <div
                      className="absolute w-2.5 h-[1.5px] bg-[#D4A853] origin-left"
                      style={{
                        transform: `rotate(${comp.phase}rad)`,
                        left: '50%',
                      }}
                    />
                    <div className="w-1 h-1 rounded-full bg-[#EBE3D5]" />
                  </div>
                  <span className="text-[10px] text-[#EBE3D5]/80">{phaseDeg}°</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
