import React from 'react';

export type ModuleType = 'landing' | 'entanglement' | 'measurement' | 'bell_test';

interface NavbarProps {
  activeModule: ModuleType;
  onSelectModule: (mod: ModuleType) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeModule,
  onSelectModule,
}) => {
  const navItems: { id: ModuleType; num: string; label: string }[] = [
    { id: 'entanglement', num: '01', label: 'Paired Photons' },
    { id: 'measurement', num: '02', label: 'Tilt the Lens' },
    { id: 'bell_test', num: '03', label: 'The Scoreboard' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#EBE3D5]/12 bg-[#111110]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button
            type="button"
            onClick={() => onSelectModule('landing')}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <span className="font-mono text-sm font-bold tracking-[0.22em] text-[#EBE3D5] group-hover:text-[#D4A853] transition-colors">
              NONLOCAL
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectModule(item.id)}
                  className={`py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors border-b cursor-pointer ${
                    isActive
                      ? 'text-[#D4A853] border-[#D4A853]'
                      : 'text-[#9E9587] border-transparent hover:text-[#EBE3D5]'
                  }`}
                >
                  <span className="opacity-50 mr-1.5">{item.num}</span>
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden sm:block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E9587]">
            Qiskit Aer
          </div>
        </div>

        {/* Mobile Sub-Navigation */}
        <div className="flex md:hidden overflow-x-auto py-2 gap-4 border-t border-[#EBE3D5]/10">
          {navItems.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectModule(item.id)}
                className={`font-mono text-[10px] uppercase tracking-[0.14em] whitespace-nowrap py-1 border-b ${
                  isActive
                    ? 'text-[#D4A853] border-[#D4A853]'
                    : 'text-[#9E9587] border-transparent'
                }`}
              >
                {item.num} {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
