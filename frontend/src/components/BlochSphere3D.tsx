import React, { useRef, useEffect, useState } from 'react';
import { BlochVector } from '../types/quantum';
import { Compass, RotateCw } from 'lucide-react';

interface BlochSphere3DProps {
  vector: BlochVector;
  title?: string;
  qubitName?: string;
}

export const BlochSphere3D: React.FC<BlochSphere3DProps> = ({
  vector,
  title = "Bloch Sphere Representation",
  qubitName = "Qubit A",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotX, setRotX] = useState<number>(20);
  const [rotY, setRotY] = useState<number>(45);
  const isDragging = useRef<boolean>(false);
  const lastMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const length = Math.sqrt(vector.x ** 2 + vector.y ** 2 + vector.z ** 2);
  const isPure = Math.abs(length - 1.0) < 0.05;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.38;

    ctx.clearRect(0, 0, width, height);

    const radX = (rotX * Math.PI) / 180;
    const radY = (rotY * Math.PI) / 180;

    const project = (x: number, y: number, z: number): [number, number, number] => {
      const x1 = x * Math.cos(radY) + z * Math.sin(radY);
      const y1 = y;
      const z1 = -x * Math.sin(radY) + z * Math.cos(radY);

      const x2 = x1;
      const y2 = y1 * Math.cos(radX) - z1 * Math.sin(radX);
      const z2 = y1 * Math.sin(radX) + z1 * Math.cos(radX);

      const px = cx + x2 * radius;
      const py = cy - z2 * radius;
      return [px, py, y2];
    };

    // Outer sphere boundary
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(235, 227, 213, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Subtle radial fill
    const grad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
    grad.addColorStop(0, 'rgba(212, 168, 83, 0.05)');
    grad.addColorStop(1, 'rgba(235, 227, 213, 0.01)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Equator circle
    ctx.beginPath();
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const angle = (i / steps) * 2 * Math.PI;
      const ex = Math.cos(angle);
      const ey = Math.sin(angle);
      const [px, py] = project(ex, ey, 0);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(212, 168, 83, 0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    const drawAxis = (x: number, y: number, z: number, label: string, color: string) => {
      const [px0, py0] = project(-x * 1.1, -y * 1.1, -z * 1.1);
      const [px1, py1] = project(x * 1.15, y * 1.15, z * 1.15);

      ctx.beginPath();
      ctx.moveTo(px0, py0);
      ctx.lineTo(px1, py1);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(label, px1 + 4, py1 + 4);
    };

    drawAxis(0, 0, 1, '+Z |0⟩', '#D4A853');
    drawAxis(1, 0, 0, '+X |+⟩', '#EBE3D5');
    drawAxis(0, 1, 0, '+Y |+i⟩', '#9E9587');

    const [spx, spy] = project(0, 0, -1.2);
    ctx.fillStyle = '#9E9587';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('-Z |1⟩', spx + 4, spy + 4);

    // State vector arrow
    const [vx, vy] = project(vector.x, vector.y, vector.z);
    const [ox, oy] = project(0, 0, 0);

    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(vx, vy);
    ctx.strokeStyle = isPure ? '#D4A853' : '#C9644A';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(vx, vy, 4.5, 0, 2 * Math.PI);
    ctx.fillStyle = isPure ? '#D4A853' : '#C9644A';
    ctx.fill();
    ctx.strokeStyle = '#EBE3D5';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ox, oy, 2.5, 0, 2 * Math.PI);
    ctx.fillStyle = '#9E9587';
    ctx.fill();
  }, [vector, rotX, rotY, isPure]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    setRotY((prev) => (prev + dx * 0.6) % 360);
    setRotX((prev) => Math.max(-85, Math.min(85, prev - dy * 0.6)));
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  return (
    <div className="glass-panel p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-[#EBE3D5]/10 pb-2">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-[#D4A853]" />
          <h3 className="text-sm font-semibold text-[#EBE3D5]">{title}</h3>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-sm bg-[#111110] border border-[#D4A853]/30 text-[#D4A853]">
            {qubitName}
          </span>
        </div>
        <button
          onClick={() => {
            setRotX(20);
            setRotY(45);
          }}
          className="flex items-center gap-1 text-[11px] text-[#9E9587] hover:text-[#D4A853] transition-colors"
          title="Reset viewpoint"
        >
          <RotateCw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={280}
            height={260}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="cursor-grab active:cursor-grabbing rounded-sm bg-[#111110] border border-[#EBE3D5]/10"
          />
          <div className="absolute bottom-2 left-2 text-[9px] font-mono text-[#9E9587] bg-[#111110]/90 px-1.5 py-0.5 rounded-sm border border-[#EBE3D5]/10">
            Drag to rotate 3D
          </div>
        </div>

        <div className="w-full mt-3 grid grid-cols-3 gap-2 text-center font-mono text-xs">
          <div className="p-1.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/10">
            <span className="text-[#9E9587] block text-[10px]">r_x</span>
            <span className="text-[#EBE3D5] font-bold">{vector.x.toFixed(3)}</span>
          </div>
          <div className="p-1.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/10">
            <span className="text-[#9E9587] block text-[10px]">r_y</span>
            <span className="text-[#9E9587] font-bold">{vector.y.toFixed(3)}</span>
          </div>
          <div className="p-1.5 rounded-sm bg-[#111110] border border-[#EBE3D5]/10">
            <span className="text-[#9E9587] block text-[10px]">r_z</span>
            <span className="text-[#D4A853] font-bold">{vector.z.toFixed(3)}</span>
          </div>
        </div>

        <div className="w-full mt-2 flex items-center justify-between text-xs px-2 py-1 rounded-sm bg-[#111110] border border-[#EBE3D5]/10 font-mono">
          <span className="text-[#9E9587]">Radius |r⃗|:</span>
          <span
            className={`font-bold ${
              length < 0.1
                ? 'text-[#C9644A]'
                : isPure
                ? 'text-[#D4A853]'
                : 'text-[#EBE3D5]'
            }`}
          >
            {length.toFixed(3)} ({length < 0.05 ? 'Maximally Mixed' : isPure ? 'Pure State' : 'Mixed State'})
          </span>
        </div>
      </div>
    </div>
  );
};
