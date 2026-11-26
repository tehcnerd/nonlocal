import React, { useState } from 'react';
import { Navbar, ModuleType } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { EntanglementLab } from './modules/EntanglementLab';
import { MeasurementLab } from './modules/MeasurementLab';
import { BellTestLab } from './modules/BellTestLab';

export const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleType>('landing');

  const handleSelectModule = (mod: ModuleType) => {
    setActiveModule(mod);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#111110] text-[#EBE3D5]">
      <Navbar
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
      />

      {activeModule === 'landing' ? (
        <main className="flex-1">
          <LandingPage onEnterLab={(mod) => handleSelectModule(mod || 'entanglement')} />
        </main>
      ) : (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {activeModule === 'entanglement' && <EntanglementLab />}
          {activeModule === 'measurement' && <MeasurementLab />}
          {activeModule === 'bell_test' && <BellTestLab />}
        </main>
      )}

      <footer className="w-full border-t border-[#EBE3D5]/10 bg-[#111110] py-6 text-xs text-[#9E9587]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="text-[#EBE3D5] font-bold">NONLOCAL</span>
            <span>&mdash;</span>
            <span>Quantum Entanglement</span>
          </div>

          <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.12em]">
            <span>Qiskit Aer</span>
            <span>&bull;</span>
            <span>FastAPI + React</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
