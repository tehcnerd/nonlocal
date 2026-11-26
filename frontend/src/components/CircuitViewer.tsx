import React, { useState } from 'react';
import { CircuitInfo } from '../types/quantum';
import { Cpu, Terminal, Eye } from 'lucide-react';

interface CircuitViewerProps {
  circuit: CircuitInfo;
  title?: string;
}

export const CircuitViewer: React.FC<CircuitViewerProps> = ({ circuit, title = "Quantum Circuit Architecture" }) => {
  const [viewMode, setViewMode] = useState<'visual' | 'ascii'>('visual');

  const getGateBadgeStyle = (name: string) => {
    switch (name.toLowerCase()) {
      case 'h':
        return 'bg-[#D4A853]/15 border-[#D4A853]/50 text-[#D4A853]';
      case 'x':
      case 'y':
      case 'z':
        return 'bg-[#EBE3D5]/10 border-[#EBE3D5]/30 text-[#EBE3D5]';
      case 'cx':
        return 'bg-[#7D9B76]/20 border-[#7D9B76]/50 text-[#A3C29B]';
      case 'ry':
      case 'rz':
        return 'bg-[#C9644A]/15 border-[#C9644A]/50 text-[#E08A73]';
      case 'sdg':
        return 'bg-[#9E9587]/20 border-[#9E9587]/40 text-[#EBE3D5]';
      default:
        return 'bg-[#24221F] border-[#EBE3D5]/20 text-[#EBE3D5]';
    }
  };

  return (
    <div className="glass-panel p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-[#EBE3D5]/10 pb-2">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#D4A853]" />
          <h3 className="text-sm font-semibold text-[#EBE3D5]">{title}</h3>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-sm bg-[#111110] text-[#9E9587] border border-[#EBE3D5]/10">
            {circuit.num_qubits} Qubits • {circuit.gates.length} Gates
          </span>
        </div>

        <div className="flex items-center p-0.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/10 text-xs">
          <button
            onClick={() => setViewMode('visual')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-sm transition-all ${
              viewMode === 'visual'
                ? 'bg-[#D4A853]/15 text-[#D4A853] border border-[#D4A853]/40'
                : 'text-[#9E9587] hover:text-[#EBE3D5]'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Visual</span>
          </button>
          <button
            onClick={() => setViewMode('ascii')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-sm transition-all ${
              viewMode === 'ascii'
                ? 'bg-[#D4A853]/15 text-[#D4A853] border border-[#D4A853]/40'
                : 'text-[#9E9587] hover:text-[#EBE3D5]'
            }`}
          >
            <Terminal className="w-3 h-3" />
            <span>Qiskit ASCII</span>
          </button>
        </div>
      </div>

      {viewMode === 'visual' ? (
        <div className="overflow-x-auto py-3">
          <div className="min-w-fit flex flex-col gap-4 bg-[#111110] p-4 rounded-sm border border-[#EBE3D5]/10 relative">
            {Array.from({ length: circuit.num_qubits }).map((_, qIdx) => (
              <div key={qIdx} className="flex items-center h-10 relative">
                <div className="w-12 flex-shrink-0 font-mono text-xs text-[#D4A853] font-bold flex items-center gap-1">
                  <span>|q_{qIdx}⟩</span>
                </div>

                <div className="absolute left-12 right-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#EBE3D5]/20 z-0" />

                <div className="flex items-center gap-4 pl-4 z-10">
                  {circuit.gates.map((gate, gIdx) => {
                    const isTargetOrControl = gate.qubits.includes(qIdx);
                    if (!isTargetOrControl) {
                      return <div key={gIdx} className="w-12 h-8" />;
                    }

                    if (gate.name === 'cx') {
                      const isControl = gate.qubits[0] === qIdx;
                      return (
                        <div key={gIdx} className="w-12 h-8 flex items-center justify-center relative">
                          {isControl ? (
                            <div className="w-3 h-3 rounded-full bg-[#D4A853]" />
                          ) : (
                            <div className="w-6 h-6 rounded-full border-2 border-[#D4A853] bg-[#111110] flex items-center justify-center text-[#D4A853] font-bold text-xs">
                              +
                            </div>
                          )}
                        </div>
                      );
                    }

                    return (
                      <div
                        key={gIdx}
                        className={`w-12 h-8 rounded-sm border flex flex-col items-center justify-center font-mono text-xs font-bold transition-transform hover:scale-105 ${getGateBadgeStyle(
                          gate.name
                        )}`}
                      >
                        <span>{gate.name.toUpperCase()}</span>
                        {gate.params && gate.params.length > 0 && (
                          <span className="text-[9px] opacity-80">
                            {gate.params[0].toFixed(2)}
                          </span>
                        )}
                      </div>
                    );
                  })}

                  <div className="w-10 h-8 rounded-sm border border-[#C9644A]/40 bg-[#C9644A]/10 flex items-center justify-center font-mono text-[10px] text-[#E08A73]">
                    [M]
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <pre className="font-mono text-xs text-[#D4A853] bg-[#111110] p-4 rounded-sm border border-[#EBE3D5]/10 overflow-x-auto leading-relaxed">
          {circuit.text}
        </pre>
      )}
    </div>
  );
};
