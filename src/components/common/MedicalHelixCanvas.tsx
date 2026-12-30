import React, { useEffect, useRef } from 'react';

interface MedicalHelixCanvasProps {
  className?: string;
}

export const MedicalHelixCanvas: React.FC<MedicalHelixCanvasProps> = ({
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let time = 0;

    // Handle high DPI displays
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / height - 0.5) * 2;
      mouseRef.current.targetX = x;
      mouseRef.current.targetY = y;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Particles background
    const numParticles = 45;
    const particles = Array.from({ length: numParticles }, () => ({
      x: (Math.random() - 0.5) * 600,
      y: (Math.random() - 0.5) * 800,
      z: Math.random() * 500,
      radius: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.5 + 0.2,
      speedZ: Math.random() * 0.4 + 0.1,
    }));

    // Helix Configuration
    const numPoints = 32; // number of nodes per strand
    const helixRadius = 110;
    const helixLength = 540;

    const render = () => {
      time += 0.012;

      // Smooth mouse interpolation
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      const mouseX = mouseRef.current.x;
      const mouseY = mouseRef.current.y;

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2 + mouseX * 25;
      const centerY = height / 2 + mouseY * 25;

      // Render floating background dust particles
      ctx.save();
      for (let i = 0; i < numParticles; i++) {
        const p = particles[i];
        p.z -= p.speedZ;
        if (p.z < 1) p.z = 500;

        const scale = 300 / (300 + p.z);
        const px = centerX + p.x * scale;
        const py = centerY + p.y * scale;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          ctx.beginPath();
          ctx.arc(px, py, p.radius * scale, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 200, 232, ${p.alpha * scale})`;
          ctx.fill();
        }
      }
      ctx.restore();

      // Store strand node 3D points
      const strandA: { x: number; y: number; z: number; px: number; py: number; alpha: number; scale: number }[] = [];
      const strandB: { x: number; y: number; z: number; px: number; py: number; alpha: number; scale: number }[] = [];

      const rotY = time * 0.7 + mouseX * 0.8;
      const rotX = mouseY * 0.4 + 0.1;

      for (let i = 0; i < numPoints; i++) {
        const t = (i / (numPoints - 1) - 0.5);
        const y3d = t * helixLength;
        const angle = t * Math.PI * 4 + rotY;

        // Strand A 3D
        const x3dA = Math.cos(angle) * helixRadius;
        const z3dA = Math.sin(angle) * helixRadius;

        // Strand B 3D (180 deg out of phase)
        const x3dB = Math.cos(angle + Math.PI) * helixRadius;
        const z3dB = Math.sin(angle + Math.PI) * helixRadius;

        // Rotate X axis
        const yRotA = y3d * Math.cos(rotX) - z3dA * Math.sin(rotX);
        const zRotA = y3d * Math.sin(rotX) + z3dA * Math.cos(rotX);

        const yRotB = y3d * Math.cos(rotX) - z3dB * Math.sin(rotX);
        const zRotB = y3d * Math.sin(rotX) + z3dB * Math.cos(rotX);

        // Perspective projections
        const focalLength = 420;
        const scaleA = focalLength / (focalLength + zRotA + 200);
        const scaleB = focalLength / (focalLength + zRotB + 200);

        const pxA = centerX + x3dA * scaleA;
        const pyA = centerY + yRotA * scaleA;

        const pxB = centerX + x3dB * scaleB;
        const pyB = centerY + yRotB * scaleB;

        const alphaA = Math.max(0.15, Math.min(1, (z3dA + helixRadius) / (2 * helixRadius)));
        const alphaB = Math.max(0.15, Math.min(1, (z3dB + helixRadius) / (2 * helixRadius)));

        strandA.push({ x: x3dA, y: yRotA, z: zRotA, px: pxA, py: pyA, alpha: alphaA, scale: scaleA });
        strandB.push({ x: x3dB, y: yRotB, z: zRotB, px: pxB, py: pyB, alpha: alphaB, scale: scaleB });
      }

      // Draw connecting rungs (Base pairs / Bone lattice connectors)
      for (let i = 0; i < numPoints; i += 2) {
        const ptA = strandA[i];
        const ptB = strandB[i];

        const avgScale = (ptA.scale + ptB.scale) / 2;
        const avgAlpha = (ptA.alpha + ptB.alpha) / 2;

        ctx.beginPath();
        ctx.moveTo(ptA.px, ptA.py);
        ctx.lineTo(ptB.px, ptB.py);

        const rungGradient = ctx.createLinearGradient(ptA.px, ptA.py, ptB.px, ptB.py);
        rungGradient.addColorStop(0, `rgba(0, 200, 232, ${avgAlpha * 0.7})`);
        rungGradient.addColorStop(0.5, `rgba(25, 185, 165, ${avgAlpha * 0.9})`);
        rungGradient.addColorStop(1, `rgba(0, 200, 232, ${avgAlpha * 0.7})`);

        ctx.strokeStyle = rungGradient;
        ctx.lineWidth = 1.6 * avgScale;
        ctx.stroke();

        // Mid-point node (Feature embedding activation)
        const midX = (ptA.px + ptB.px) / 2;
        const midY = (ptA.py + ptB.py) / 2;
        ctx.beginPath();
        ctx.arc(midX, midY, 2.5 * avgScale, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 247, 250, ${avgAlpha * 0.8})`;
        ctx.fill();
      }

      // Draw Strand Curves & Glow
      const drawStrandCurve = (
        points: typeof strandA,
        color: string,
        glowColor: string
      ) => {
        if (points.length < 2) return;

        // Glow pass
        ctx.save();
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(points[0].px, points[0].py);
        for (let i = 1; i < points.length; i++) {
          const xc = (points[i].px + points[i - 1].px) / 2;
          const yc = (points[i].py + points[i - 1].py) / 2;
          ctx.quadraticCurveTo(points[i - 1].px, points[i - 1].py, xc, yc);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();

        // Nodes on strand
        for (let i = 0; i < points.length; i++) {
          const pt = points[i];
          const nodeRadius = (i % 3 === 0 ? 4.5 : 3) * pt.scale;

          ctx.beginPath();
          ctx.arc(pt.px, pt.py, nodeRadius, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(pt.px, pt.py, nodeRadius * 0.4, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
        }
      };

      drawStrandCurve(strandA, 'rgba(0, 200, 232, 0.95)', '#00C8E8');
      drawStrandCurve(strandB, 'rgba(25, 185, 165, 0.95)', '#19B9A5');

      // Scanning horizon laser pulse across canvas
      const scanY = (Math.sin(time * 0.9) * 0.45 + 0.5) * height;
      const scanGrad = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 12);
      scanGrad.addColorStop(0, 'rgba(0, 200, 232, 0)');
      scanGrad.addColorStop(0.5, 'rgba(0, 200, 232, 0.18)');
      scanGrad.addColorStop(1, 'rgba(0, 200, 232, 0)');

      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 12, width, 24);

      ctx.beginPath();
      ctx.moveTo(width * 0.1, scanY);
      ctx.lineTo(width * 0.9, scanY);
      ctx.strokeStyle = 'rgba(0, 200, 232, 0.4)';
      ctx.lineWidth = 0.8;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
    </div>
  );
};
