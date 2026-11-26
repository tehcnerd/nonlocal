import React, { useState } from 'react';
import { DensityMatrixData } from '../types/quantum';
import { Grid } from 'lucide-react';

interface DensityMatrixViewerProps {
  matrix: DensityMatrixData;
  title?: string;
  labels?: string[];
  purity?: number;
}

export const DensityMatrixViewer: React.FC<DensityMatrixViewerProps> = ({
  matrix,
  title = "Density Matrix ρ",
  labels,
  purity,
}) => {
  const [componentMode, setComponentMode] = useState<'real' | 'imag' | 'magnitude'>('real');

  const dim = matrix.rows;
  const defaultLabels = labels || (
    dim === 2
      ? ['|0⟩', '|1⟩']
      : dim === 4
      ? ['|00⟩', '|01⟩', '|10⟩', '|11⟩']
      : dim === 8
      ? ['|000⟩', '|001⟩', '|010⟩', '|011⟩', '|100⟩', '|101⟩', '|110⟩', '|111⟩']
      : Array.from({ length: dim }, (_, i) => `|${i}⟩`)
  );

  const activeData =
    componentMode === 'real'
      ? matrix.real
      : componentMode === 'imag'
      ? matrix.imag
      : matrix.magnitude;

  const getColor = (val: number, mode: 'real' | 'imag' | 'magnitude') => {
    if (mode === 'magnitude') {
      const alpha = Math.min(1, Math.max(0, val));
      return `rgba(212, 168, 83, ${alpha * 0.65 + 0.06})`;
    }
    if (val >= 0) {
      const alpha = Math.min(1, val);
      return `rgba(212, 168, 83, ${alpha * 0.65 + 0.06})`; // Antique gold for positive
    } else {
      const alpha = Math.min(1, Math.abs(val));
      return `rgba(201, 100, 74, ${alpha * 0.65 + 0.06})`; // Terracotta for negative
    }
  };

  return (
    <div className="glass-panel p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-[#EBE3D5]/10 pb-2 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Grid className="w-4 h-4 text-[#D4A853]" />
          <h3 className="text-sm font-semibold text-[#EBE3D5]">{title}</h3>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-sm bg-[#111110] text-[#9E9587]">
            {dim}×{dim}
          </span>
          {purity !== undefined && (
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/15 text-[#EBE3D5]">
              Purity Tr(ρ²): {purity.toFixed(3)}
            </span>
          )}
        </div>

        <div className="flex items-center p-0.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/10 text-xs">
          <button
            onClick={() => setComponentMode('real')}
            className={`px-2.5 py-1 rounded-sm transition-all ${
              componentMode === 'real'
                ? 'bg-[#D4A853]/15 text-[#D4A853] border border-[#D4A853]/40'
                : 'text-[#9E9587] hover:text-[#EBE3D5]'
            }`}
          >
            Re(ρ)
          </button>
          <button
            onClick={() => setComponentMode('imag')}
            className={`px-2.5 py-1 rounded-sm transition-all ${
              componentMode === 'imag'
                ? 'bg-[#D4A853]/15 text-[#D4A853] border border-[#D4A853]/40'
                : 'text-[#9E9587] hover:text-[#EBE3D5]'
            }`}
          >
            Im(ρ)
          </button>
          <button
            onClick={() => setComponentMode('magnitude')}
            className={`px-2.5 py-1 rounded-sm transition-all ${
              componentMode === 'magnitude'
                ? 'bg-[#D4A853]/15 text-[#D4A853] border border-[#D4A853]/40'
                : 'text-[#9E9587] hover:text-[#EBE3D5]'
            }`}
          >
            |ρ|
          </button>
        </div>
      </div>

      <div className="overflow-x-auto py-2">
        <div className="inline-block min-w-full">
          <div className="flex flex-col items-center">
            <div className="flex gap-1.5 ml-12 mb-1.5">
              {defaultLabels.map((lbl, idx) => (
                <div
                  key={idx}
                  className="w-14 sm:w-16 text-center font-mono text-[11px] font-bold text-[#D4A853]"
                >
                  ⟨{lbl.replace(/[|⟩]/g, '')}|
                </div>
              ))}
            </div>

            {activeData.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center gap-1.5 mb-1.5">
                <div className="w-12 text-right pr-2 font-mono text-[11px] font-bold text-[#9E9587]">
                  {defaultLabels[rIdx]}
                </div>

                {row.map((val, cIdx) => {
                  const isDiag = rIdx === cIdx;
                  const realVal = matrix.real[rIdx][cIdx];
                  const imagVal = matrix.imag[rIdx][cIdx];

                  return (
                    <div
                      key={cIdx}
                      style={{ backgroundColor: getColor(val, componentMode) }}
                      className={`w-14 sm:w-16 h-12 rounded-sm border flex flex-col items-center justify-center font-mono transition-transform hover:scale-105 cursor-pointer relative group ${
                        isDiag
                          ? 'border-[#D4A853]/60'
                          : 'border-[#EBE3D5]/10'
                      }`}
                      title={`${defaultLabels[rIdx]}⟨${defaultLabels[cIdx].replace(/[|⟩]/g, '')}|: ${realVal.toFixed(
                        4
                      )} + ${imagVal.toFixed(4)}i`}
                    >
                      <span className="text-[11px] font-bold text-[#EBE3D5]">
                        {val.toFixed(2)}
                      </span>
                      <span className="text-[8px] text-[#EBE3D5]/70 uppercase tracking-tighter">
                        {isDiag ? 'Pop' : 'Coh'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[#9E9587] border-t border-[#EBE3D5]/10 pt-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm border border-[#D4A853]/60 bg-[#D4A853]/30" />
            <span>Diagonal: Populations (probabilities)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm border border-[#EBE3D5]/20 bg-[#C9644A]/30" />
            <span>Off-Diagonal: Quantum Coherences</span>
          </div>
        </div>
      </div>
    </div>
  );
};
