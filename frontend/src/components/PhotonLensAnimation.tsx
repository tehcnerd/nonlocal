import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Play } from 'lucide-react';

interface PhotonLensAnimationProps {
  stateType: 'bell' | 'separable';
  bellSubtype: string;
  separableSubtype: string;
  probabilities: Record<string, number>;
}

interface PulseState {
  active: boolean;
  progress: number; // 0 to 1
  aliceBit: '0' | '1'; // 0 = PASS, 1 = BLOCK
  bobBit: '0' | '1';
}

export const PhotonLensAnimation: React.FC<PhotonLensAnimationProps> = ({
  stateType,
  bellSubtype,
  separableSubtype,
  probabilities,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pulseRef = useRef<PulseState>({
    active: false,
    progress: 0,
    aliceBit: '0',
    bobBit: '0',
  });
  const animIdRef = useRef<number | null>(null);

  const [lastOutcome, setLastOutcome] = useState<{
    alice: 'PASS' | 'BLOCK';
    bob: 'PASS' | 'BLOCK';
    matched: boolean;
  } | null>(null);
  const [tally, setTally] = useState<{ total: number; matched: number }>({
    total: 0,
    matched: 0,
  });

  // Sample a pair of outcomes from the actual Qiskit probability distribution
  const samplePair = useCallback((): ['0' | '1', '0' | '1'] => {
    const entries = Object.entries(probabilities);
    if (entries.length === 0) return ['0', '0'];
    const r = Math.random();
    let acc = 0;
    for (const [bs, p] of entries) {
      acc += p;
      if (r <= acc) {
        // Qiskit bitstring is |q1 q0> -> Bob is bs[0], Alice is bs[1]
        const bob = (bs[0] === '1' ? '1' : '0') as '0' | '1';
        const alice = (bs[1] === '1' ? '1' : '0') as '0' | '1';
        return [alice, bob];
      }
    }
    return ['0', '0'];
  }, [probabilities]);

  const fireSinglePair = useCallback(() => {
    const [aliceBit, bobBit] = samplePair();
    pulseRef.current = {
      active: true,
      progress: 0,
      aliceBit,
      bobBit,
    };
  }, [samplePair]);

  // Reset tally & fire one demo pulse when state changes
  useEffect(() => {
    setTally({ total: 0, matched: 0 });
    setLastOutcome(null);
    fireSinglePair();
  }, [stateType, bellSubtype, separableSubtype, fireSinglePair]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const aliceX = 115;
      const bobX = w - 115;

      ctx.clearRect(0, 0, w, h);

      // Horizontal optical axis
      ctx.beginPath();
      ctx.moveTo(45, cy);
      ctx.lineTo(w - 45, cy);
      ctx.strokeStyle = 'rgba(235, 227, 213, 0.1)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      const p = pulseRef.current;
      const hitLens = p.progress >= 0.65;

      // Helper to draw a polarizing sunglasses lens
      const drawLens = (x: number, label: string, outcomeBit: '0' | '1', showHit: boolean) => {
        const lensW = 24;
        const lensH = 92;
        const isPass = outcomeBit === '0';

        // Outer frame
        ctx.fillStyle = '#181715';
        ctx.strokeStyle = showHit
          ? isPass
            ? '#D4A853'
            : '#C9644A'
          : 'rgba(235, 227, 213, 0.3)';
        ctx.lineWidth = showHit ? 2 : 1.2;
        ctx.fillRect(x - lensW / 2, cy - lensH / 2, lensW, lensH);
        ctx.strokeRect(x - lensW / 2, cy - lensH / 2, lensW, lensH);

        // Polarizing vertical slit lines
        ctx.strokeStyle = 'rgba(235, 227, 213, 0.16)';
        ctx.lineWidth = 1;
        for (let gx = x - 6; gx <= x + 6; gx += 4) {
          ctx.beginPath();
          ctx.moveTo(gx, cy - lensH / 2 + 6);
          ctx.lineTo(gx, cy + lensH / 2 - 6);
          ctx.stroke();
        }

        // Lens label
        ctx.fillStyle = '#9E9587';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, cy - lensH / 2 - 10);

        if (showHit) {
          ctx.fillStyle = isPass ? '#D4A853' : '#C9644A';
          ctx.font = 'bold 11px "JetBrains Mono", monospace';
          ctx.fillText(isPass ? 'PASS' : 'BLOCK', x, cy + lensH / 2 + 18);
        }
      };

      drawLens(aliceX, "ALICE'S LENS", p.aliceBit, hitLens);
      drawLens(bobX, "BOB'S LENS", p.bobBit, hitLens);

      // Central Photon Source
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, 2 * Math.PI);
      ctx.fillStyle = '#181715';
      ctx.fill();
      ctx.strokeStyle = stateType === 'bell' ? '#D4A853' : 'rgba(235, 227, 213, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, 2 * Math.PI);
      ctx.fillStyle = stateType === 'bell' ? '#D4A853' : '#EBE3D5';
      ctx.fill();

      ctx.fillStyle = '#9E9587';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(stateType === 'bell' ? 'PAIRED SOURCE' : 'UNLINKED SOURCE', cx, cy - 26);

      // Animate photons traveling
      if (p.active) {
        p.progress += 0.022;

        const travelFrac = Math.min(1, p.progress / 0.65);
        const ax = cx - (cx - aliceX) * travelFrac;
        const bx = cx + (bobX - cx) * travelFrac;

        // Entangled wave link between the two photons before they hit the lenses
        if (stateType === 'bell' && !hitLens) {
          ctx.beginPath();
          for (let lx = ax; lx <= bx; lx += 6) {
            const norm = (lx - ax) / Math.max(1, bx - ax);
            const waveY = cy + Math.sin(norm * Math.PI * 6 + p.progress * 14) * 5;
            if (lx === ax) ctx.moveTo(lx, waveY);
            else ctx.lineTo(lx, waveY);
          }
          ctx.strokeStyle = 'rgba(212, 168, 83, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Before hitting lens: draw photons in flight
        if (!hitLens) {
          [ax, bx].forEach((px) => {
            ctx.beginPath();
            ctx.arc(px, cy, 5, 0, 2 * Math.PI);
            ctx.fillStyle = '#EBE3D5';
            ctx.fill();
          });
        } else {
          // After hitting lens: PASS continues through, BLOCK stops at lens
          const postFrac = (p.progress - 0.65) / 0.35;

          if (p.aliceBit === '0') {
            const passX = aliceX - postFrac * 65;
            ctx.beginPath();
            ctx.arc(passX, cy, 4.5, 0, 2 * Math.PI);
            ctx.fillStyle = '#D4A853';
            ctx.fill();
          }

          if (p.bobBit === '0') {
            const passX = bobX + postFrac * 65;
            ctx.beginPath();
            ctx.arc(passX, cy, 4.5, 0, 2 * Math.PI);
            ctx.fillStyle = '#D4A853';
            ctx.fill();
          }
        }

        if (p.progress >= 1) {
          p.active = false;
          const aliceRes = p.aliceBit === '0' ? 'PASS' : 'BLOCK';
          const bobRes = p.bobBit === '0' ? 'PASS' : 'BLOCK';
          const matched = aliceRes === bobRes;
          setLastOutcome({ alice: aliceRes, bob: bobRes, matched });
          setTally((prev) => ({
            total: prev.total + 1,
            matched: prev.matched + (matched ? 1 : 0),
          }));
        }
      }

      animIdRef.current = requestAnimationFrame(draw);
    };

    animIdRef.current = requestAnimationFrame(draw);
    return () => {
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
    };
  }, [stateType]);

  return (
    <div className="glass-panel p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EBE3D5]/10 pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4A853] block">
            Live Optical Setup
          </span>
          <h3 className="font-serif-display text-2xl text-[#EBE3D5]">
            Photons Hitting Polarized Lenses
          </h3>
        </div>

        <button
          type="button"
          onClick={fireSinglePair}
          className="px-4 py-2 bg-[#111110] border border-[#D4A853]/50 text-[#D4A853] font-mono text-[11px] uppercase tracking-[0.14em] hover:bg-[#D4A853] hover:text-[#111110] transition-colors inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Play className="w-3 h-3" />
          <span>Fire Single Pair</span>
        </button>
      </div>

      <div className="w-full overflow-x-auto">
        <canvas
          ref={canvasRef}
          width={760}
          height={190}
          className="w-full h-44 bg-[#111110] border border-[#EBE3D5]/10"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#9E9587]">
        <div>
          {lastOutcome ? (
            <span>
              Last pair: Alice{' '}
              <strong className={lastOutcome.alice === 'PASS' ? 'text-[#D4A853]' : 'text-[#C9644A]'}>
                {lastOutcome.alice}
              </strong>{' '}
              &bull; Bob{' '}
              <strong className={lastOutcome.bob === 'PASS' ? 'text-[#D4A853]' : 'text-[#C9644A]'}>
                {lastOutcome.bob}
              </strong>{' '}
              ({lastOutcome.matched ? 'Agreed' : 'Opposite'})
            </span>
          ) : (
            <span>Firing photon pair...</span>
          )}
        </div>
        <div>
          Observed agreement: <strong className="text-[#EBE3D5]">{tally.matched}/{tally.total}</strong>
        </div>
      </div>
    </div>
  );
};
