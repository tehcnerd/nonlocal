import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { ModuleType } from './Navbar';

interface LandingPageProps {
  onEnterLab: (mod?: ModuleType) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterLab }) => {
  const scrollToStory = () => {
    const el = document.getElementById('sunglasses-story');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col bg-[#111110] text-[#EBE3D5]">
      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between pt-8 pb-12 overflow-hidden border-b border-[#EBE3D5]/10">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center z-10">
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#9E9587] max-w-md leading-relaxed">
            Quantum entanglement, explained with two polarized sunglasses.
          </p>
          <button
            onClick={scrollToStory}
            className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#D4A853] border-b border-[#D4A853]/50 pb-0.5 hover:text-[#EBE3D5] hover:border-[#EBE3D5] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>The Idea</span>
            <ArrowDown className="w-3 h-3" />
          </button>
        </div>

        {/* Centerpiece: Marquee cutting behind Vermeer's The Astronomer */}
        <div className="relative my-8 sm:my-10 flex items-center justify-center">
          <div className="absolute inset-x-0 flex items-center overflow-hidden pointer-events-none select-none opacity-90">
            <div className="animate-marquee whitespace-nowrap font-mono text-4xl sm:text-6xl lg:text-7xl font-medium tracking-[0.12em] text-[#EBE3D5]/12 uppercase">
              <span>NONLOCAL &bull; POLARIZED LIGHT &bull; ENTANGLEMENT &bull; BELL TEST &bull;&nbsp;</span>
              <span>NONLOCAL &bull; POLARIZED LIGHT &bull; ENTANGLEMENT &bull; BELL TEST &bull;&nbsp;</span>
            </div>
          </div>

          <div className="relative z-10 w-[86%] max-w-lg aspect-[4/3] bg-[#181715] border border-[#EBE3D5]/20 p-2 sm:p-3">
            <img
              src="/renaissance-hero.jpg"
              alt="The Astronomer — Johannes Vermeer, 1668"
              className="w-full h-full object-cover object-center grayscale-[10%] contrast-[1.06]"
            />
            <div className="flex items-center justify-between pt-2 px-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9E9587]">
              <span>Johannes Vermeer, 1668</span>
              <span>The Astronomer</span>
            </div>
          </div>
        </div>

        {/* Oversized Editorial Headline + CTA */}
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center z-10">
          <h1 className="font-serif-display text-5xl sm:text-7xl lg:text-8xl tracking-tight text-[#EBE3D5] leading-[0.95]">
            Two lenses, <span className="italic text-[#D4A853]">one</span> photon pair.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#9E9587] max-w-lg leading-relaxed">
            Fire two entangled photons at two polarized sunglasses. Neither photon chooses to pass or block until it hits—yet they coordinate better than any pre-planned rule allows.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => onEnterLab('entanglement')}
              className="px-6 py-3 bg-[#D4A853] text-[#111110] font-mono text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#EBE3D5] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Enter First Lab</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={scrollToStory}
              className="px-6 py-3 border border-[#EBE3D5]/25 text-[#EBE3D5] font-mono text-xs uppercase tracking-[0.16em] hover:border-[#D4A853] hover:text-[#D4A853] transition-colors cursor-pointer"
            >
              How It Works
            </button>
          </div>
        </div>
      </section>

      {/* Concise 3-Step Sunglasses Story */}
      <section id="sunglasses-story" className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="border-b border-[#EBE3D5]/15 pb-8 mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D4A853] block mb-3">
              How It Works
            </span>
            <h2 className="font-serif-display text-4xl sm:text-6xl text-[#EBE3D5] leading-none">
              Sunglasses, tilted.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#9E9587] max-w-sm leading-relaxed">
            Polarized lenses let light pass or block it depending on angle. That simple filter is how real physics labs test entanglement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#EBE3D5]/12 border border-[#EBE3D5]/12">
          <div className="bg-[#111110] p-8 flex flex-col justify-between gap-8">
            <div>
              <span className="font-mono text-xs text-[#D4A853] tracking-widest">01 / PAIRED PHOTONS</span>
              <h3 className="font-serif-display text-3xl text-[#EBE3D5] mt-3 mb-4">
                Pass or block together.
              </h3>
              <p className="text-sm text-[#9E9587] leading-relaxed">
                Send one photon to Alice&apos;s lens and its twin to Bob&apos;s. Each lens passes or blocks 50/50—yet aligned lenses always agree.
              </p>
            </div>
            <button
              onClick={() => onEnterLab('entanglement')}
              className="text-left font-mono text-xs uppercase tracking-[0.15em] text-[#EBE3D5] hover:text-[#D4A853] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Open Lab 01</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-[#111110] p-8 flex flex-col justify-between gap-8">
            <div>
              <span className="font-mono text-xs text-[#D4A853] tracking-widest">02 / TILT THE LENS</span>
              <h3 className="font-serif-display text-3xl text-[#EBE3D5] mt-3 mb-4">
                Rotate one lens, watch the match fade.
              </h3>
              <p className="text-sm text-[#9E9587] leading-relaxed">
                Tilt Bob&apos;s sunglasses by 45° or 90°. At 90°, their outcomes become completely unrelated. At 45°, they still agree 85% of the time.
              </p>
            </div>
            <button
              onClick={() => onEnterLab('measurement')}
              className="text-left font-mono text-xs uppercase tracking-[0.15em] text-[#EBE3D5] hover:text-[#D4A853] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Open Lab 02</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-[#111110] p-8 flex flex-col justify-between gap-8">
            <div>
              <span className="font-mono text-xs text-[#C9644A] tracking-widest">03 / THE SCOREBOARD</span>
              <h3 className="font-serif-display text-3xl text-[#EBE3D5] mt-3 mb-4">
                85.4% beats the 75% ceiling.
              </h3>
              <p className="text-sm text-[#9E9587] leading-relaxed">
                Pre-programmed photons can agree at most 75% of the time (score 2.0). Real tilted lenses hit 85.4% (score 2.83). No hidden plan could do that.
              </p>
            </div>
            <button
              onClick={() => onEnterLab('bell_test')}
              className="text-left font-mono text-xs uppercase tracking-[0.15em] text-[#EBE3D5] hover:text-[#D4A853] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Open Lab 03</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
