import React, { useEffect, useRef } from 'react';
import type { BackgroundSceneMode } from '../shared/studioConfig';

interface CozyWinterBackdropProps {
  scene: BackgroundSceneMode;
  particlesEnabled: boolean;
  fireplaceGlowEnabled: boolean;
  starsEnabled: boolean;
  effectsPausedByUser: boolean;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  opacity: number;
  length: number;
}

const STAR_COORDS = [
  { x: '8%', y: '10%', s: 2, o: 0.45 },
  { x: '17%', y: '6%', s: 1.5, o: 0.35 },
  { x: '29%', y: '14%', s: 2, o: 0.5 },
  { x: '43%', y: '7%', s: 1.5, o: 0.3 },
  { x: '58%', y: '11%', s: 2.5, o: 0.45 },
  { x: '71%', y: '5%', s: 1.5, o: 0.4 },
  { x: '84%', y: '13%', s: 2, o: 0.5 },
  { x: '92%', y: '9%', s: 1.5, o: 0.35 },
  { x: '12%', y: '28%', s: 1.5, o: 0.25 },
  { x: '78%', y: '24%', s: 2, o: 0.3 },
  { x: '65%', y: '31%', s: 1.5, o: 0.2 },
];

export const CozyWinterBackdrop: React.FC<CozyWinterBackdropProps> = ({
  scene,
  particlesEnabled,
  fireplaceGlowEnabled,
  starsEnabled,
  effectsPausedByUser,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const shouldAnimateParticles =
    !effectsPausedByUser &&
    particlesEnabled &&
    (scene === 'winter-snow' || scene === 'winter-rain' || scene === 'starry-night');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!shouldAnimateParticles || prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let animationFrameId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const isRain = scene === 'winter-rain';
    const count = isRain ? 46 : scene === 'starry-night' ? 24 : 38;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: isRain ? 1 : Math.random() * 1.9 + 0.8,
      speedY: isRain ? Math.random() * 3.5 + 3.2 : Math.random() * 0.45 + 0.2,
      speedX: isRain ? -0.45 : (Math.random() - 0.5) * 0.28,
      opacity: isRain ? Math.random() * 0.22 + 0.1 : Math.random() * 0.38 + 0.14,
      length: isRain ? Math.random() * 14 + 10 : 0,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.y += p.speedY;
        p.x += p.speedX;

        if (p.y > canvas.height + 20) {
          p.y = -15;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 10) p.x = -10;
        if (p.x < -10) p.x = canvas.width + 10;

        if (isRain) {
          ctx.strokeStyle = `rgba(216, 161, 168, ${p.opacity})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.speedX * 2, p.y + p.length);
          ctx.stroke();
        } else {
          ctx.fillStyle =
            scene === 'starry-night'
              ? `rgba(223, 192, 124, ${p.opacity})`
              : `rgba(250, 243, 234, ${p.opacity})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [scene, shouldAnimateParticles]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Night sky gradient depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            scene === 'starry-night'
              ? 'radial-gradient(ellipse at 50% 0%, rgba(223, 192, 124, 0.08) 0%, transparent 65%)'
              : 'radial-gradient(ellipse at 50% 0%, rgba(217, 138, 78, 0.08) 0%, transparent 60%)',
        }}
      />

      {/* Faint distant winter stars */}
      {starsEnabled && !effectsPausedByUser && (
        <div className="absolute inset-0">
          {STAR_COORDS.map((star, idx) => (
            <span
              key={idx}
              className="absolute rounded-full bg-[#faf3ea]"
              style={{
                left: star.x,
                top: star.y,
                width: `${star.s}px`,
                height: `${star.s}px`,
                opacity: star.o,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle architectural window muntin frame suggestion at top edges */}
      {(scene === 'winter-snow' || scene === 'winter-rain') && (
        <div className="absolute inset-x-0 top-0 h-[55vh] opacity-[0.07]">
          <div className="mx-auto h-full max-w-6xl border-x border-[#faf3ea]/40">
            <div className="h-full w-1/2 border-e border-[#faf3ea]/30" />
          </div>
        </div>
      )}

      {/* Warm fireplace / candlelight radial glow */}
      {fireplaceGlowEnabled && !effectsPausedByUser && (
        <>
          <div
            className="animate-hearth-glow absolute -bottom-24 -end-24 h-[420px] w-[420px] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(217, 138, 78, 0.22) 0%, rgba(114, 38, 48, 0.12) 45%, transparent 72%)',
            }}
          />
          <div
            className="absolute -top-24 -start-24 h-[360px] w-[360px] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(223, 192, 124, 0.10) 0%, transparent 70%)',
            }}
          />
        </>
      )}

      {/* Canvas for gentle snow or winter rain */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};
