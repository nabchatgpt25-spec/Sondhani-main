import React, { useEffect, useRef } from 'react';

export const Hero3DCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 400);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 450);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle nodes floating in liquid
    const particles: Array<{
      x: number;
      y: number;
      radius: number;
      speedX: number;
      speedY: number;
      opacity: number;
      color: string;
    }> = [];

    const numParticles = 24;
    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 4 + 2,
        speedX: (Math.random() - 0.5) * 0.6,
        speedY: -Math.random() * 0.8 - 0.2,
        opacity: Math.random() * 0.6 + 0.2,
        color: i % 3 === 0 ? '#EF4444' : i % 3 === 1 ? '#DC2626' : '#B91C1C',
      });
    }

    let time = 0;
    let mouseX = width / 2;
    let mouseY = height / 2;

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    canvas.addEventListener('mousemove', onMouseMove);

    const render = () => {
      time += 0.025;
      ctx.clearRect(0, 0, width, height);

      // Center coordinates with gentle mouse parallax
      const targetCenterX = width / 2 + (mouseX - width / 2) * 0.05;
      const targetCenterY = height / 2 + (mouseY - height / 2) * 0.05;

      // Draw background radial blood glow
      const radialGlow = ctx.createRadialGradient(
        targetCenterX,
        targetCenterY,
        10,
        targetCenterX,
        targetCenterY,
        Math.min(width, height) * 0.48
      );
      radialGlow.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
      radialGlow.addColorStop(0.5, 'rgba(185, 28, 28, 0.12)');
      radialGlow.addColorStop(1, 'rgba(10, 14, 23, 0)');
      ctx.fillStyle = radialGlow;
      ctx.fillRect(0, 0, width, height);

      // Draw floating micro-cells / particles
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.shadowColor = '#EF4444';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      });

      // Draw 3D-styled liquid Blood Drop
      const dropScale = Math.min(width, height) * 0.26;
      const pulse = Math.sin(time) * 4;
      const currentScale = dropScale + pulse;

      ctx.save();
      ctx.translate(targetCenterX, targetCenterY + 15);

      // Drop Path
      ctx.beginPath();
      ctx.moveTo(0, -currentScale * 1.35);
      // Right curve down
      ctx.bezierCurveTo(
        currentScale * 0.85,
        -currentScale * 0.35,
        currentScale * 1.25,
        currentScale * 0.75,
        0,
        currentScale * 1.25
      );
      // Left curve up
      ctx.bezierCurveTo(
        -currentScale * 1.25,
        currentScale * 0.75,
        -currentScale * 0.85,
        -currentScale * 0.35,
        0,
        -currentScale * 1.35
      );
      ctx.closePath();

      // Drop 3D gradient
      const dropGradient = ctx.createRadialGradient(
        -currentScale * 0.28,
        -currentScale * 0.35,
        currentScale * 0.1,
        0,
        0,
        currentScale * 1.3
      );
      dropGradient.addColorStop(0, '#FF6B6B');
      dropGradient.addColorStop(0.2, '#EF4444');
      dropGradient.addColorStop(0.65, '#B91C1C');
      dropGradient.addColorStop(1, '#450A0A');

      ctx.fillStyle = dropGradient;
      ctx.shadowColor = 'rgba(239, 68, 68, 0.65)';
      ctx.shadowBlur = 32;
      ctx.fill();

      // Outer glass rim border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner specular light reflection / highlight
      ctx.beginPath();
      ctx.ellipse(
        -currentScale * 0.35,
        -currentScale * 0.45,
        currentScale * 0.22,
        currentScale * 0.42,
        -Math.PI / 4,
        0,
        Math.PI * 2
      );
      const specGradient = ctx.createLinearGradient(
        -currentScale * 0.5,
        -currentScale * 0.7,
        -currentScale * 0.2,
        -currentScale * 0.2
      );
      specGradient.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
      specGradient.addColorStop(0.8, 'rgba(255, 255, 255, 0.05)');
      ctx.fillStyle = specGradient;
      ctx.fill();

      // Secondary subtle rim reflection
      ctx.beginPath();
      ctx.arc(currentScale * 0.3, currentScale * 0.6, currentScale * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fill();

      // Subtle heartbeat ripple ring
      const rippleSize = ((time * 30) % 180) + currentScale;
      const rippleAlpha = Math.max(0, 1 - (rippleSize - currentScale) / 180) * 0.4;
      ctx.beginPath();
      ctx.arc(0, currentScale * 0.3, rippleSize * 0.8, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(239, 68, 68, ${rippleAlpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <div className="relative w-full h-[380px] sm:h-[440px] flex items-center justify-center pointer-events-auto">
      <canvas ref={canvasRef} className="w-full h-full cursor-pointer" />
      {/* Decorative caption badge */}
      <div className="absolute bottom-4 px-3.5 py-1.5 rounded-full bg-neutral-900/80 border border-white/10 backdrop-blur-md flex items-center gap-2 text-xs text-neutral-300 pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
        <span className="font-medium text-neutral-200">Interactive 3D Fluid Dynamics</span>
        <span className="text-neutral-500">|</span>
        <span className="text-red-400">SZMC Live Reserve</span>
      </div>
    </div>
  );
};
