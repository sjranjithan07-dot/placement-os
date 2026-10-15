import React, { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseRadius: number;
  color: string;
  alpha: number;
  pulseSpeed: number;
  pulsePhase: number;
}

export interface CosmicParticleFieldProps {
  className?: string;
  particleCount?: number;
  interactive?: boolean;
}

export const CosmicParticleField: React.FC<CosmicParticleFieldProps> = ({
  className = '',
  particleCount = 50,
  interactive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: -1000, y: -1000, active: false });
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return true;
  });

  useEffect(() => {
    const handleThemeSync = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    window.addEventListener('theme-changed', handleThemeSync);
    window.addEventListener('storage', handleThemeSync);

    const observer = new MutationObserver(() => {
      handleThemeSync();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      window.removeEventListener('theme-changed', handleThemeSync);
      window.removeEventListener('storage', handleThemeSync);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number | null = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Hardware & accessibility checks
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLowPower = typeof navigator !== 'undefined' && (
      (navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency <= 4) ||
      (typeof window !== 'undefined' && window.innerWidth < 768)
    );

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      if (prefersReducedMotion) {
        drawStaticScene();
      }
    };

    window.addEventListener('resize', handleResize);

    // Adaptive color palette: Rich Cyan/Blue/Violet/White in Dark Mode, Vibrant Blue/Indigo/Sky in Bright Mode
    const darkColors = [
      'rgba(0, 194, 255, ',   // Capgemini Cyan
      'rgba(0, 112, 173, ',   // Capgemini Blue
      'rgba(139, 92, 246, ',  // Violet
      'rgba(255, 255, 255, ', // Star white
    ];

    const lightColors = [
      'rgba(0, 112, 173, ',   // Capgemini Royal Blue
      'rgba(2, 132, 199, ',   // Sky Blue
      'rgba(79, 70, 229, ',   // Electric Indigo
      'rgba(14, 165, 233, ',  // Deep Cyan
    ];

    const colors = isDark ? darkColors : lightColors;
    const strokeBase = isDark ? 'rgba(0, 194, 255, ' : 'rgba(0, 112, 173, ';

    const particles: Particle[] = [];
    const baseCap = isLowPower ? 18 : particleCount;
    const count = Math.min(baseCap, Math.floor((width * height) / (isLowPower ? 36000 : 18000)));

    for (let i = 0; i < count; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const baseRadius = Math.random() * 1.8 + 0.9;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isLowPower ? 0.25 : 0.45),
        vy: (Math.random() - 0.5) * (isLowPower ? 0.25 : 0.45),
        radius: baseRadius,
        baseRadius,
        color,
        alpha: isDark ? Math.random() * 0.55 + 0.25 : Math.random() * 0.45 + 0.35,
        pulseSpeed: Math.random() * 0.025 + 0.01,
        pulsePhase: Math.random() * Math.PI * 2,
      });
    }

    const drawStaticScene = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.baseRadius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.alpha * 0.75})`;
        ctx.fill();
      }
    };

    if (prefersReducedMotion) {
      drawStaticScene();
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    if (interactive && !isLowPower) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseleave', handleMouseLeave);
    }

    let tick = 0;

    const render = () => {
      tick++;
      ctx.clearRect(0, 0, width, height);

      const mouse = mouseRef.current;

      // Update and draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Move
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges
        if (p.x < 0) p.x = width;
        else if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        else if (p.y > height) p.y = 0;

        // Mouse gentle repel
        if (mouse.active && !isLowPower) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120 && dist > 0) {
            const force = (120 - dist) / 120;
            p.x += (dx / dist) * force * 1.5;
            p.y += (dy / dist) * force * 1.5;
          }
        }

        // Pulse radius & opacity
        const pulse = Math.sin(tick * p.pulseSpeed + p.pulsePhase);
        const currentAlpha = Math.max(0.15, p.alpha + pulse * 0.2);
        p.radius = p.baseRadius + pulse * 0.5;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, p.radius), 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${currentAlpha})`;
        ctx.shadowColor = isDark ? `${p.color}0.8)` : `${p.color}0.35)`;
        ctx.shadowBlur = isLowPower ? 0 : (isDark ? p.radius * 3.5 : p.radius * 2);
        ctx.fill();

        // Connect nearby particles with subtle constellations (skipped on lower-powered devices to conserve CPU)
        if (!isLowPower) {
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const distSq = (p.x - p2.x) ** 2 + (p.y - p2.y) ** 2;
            const maxDist = 115;
            if (distSq < maxDist * maxDist) {
              const dist = Math.sqrt(distSq);
              const lineAlpha = (1 - dist / maxDist) * (isDark ? 0.18 : 0.22);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `${strokeBase}${lineAlpha})`;
              ctx.shadowBlur = 0;
              ctx.lineWidth = isDark ? 0.8 : 0.9;
              ctx.stroke();
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener('resize', handleResize);
      if (interactive && !isLowPower) {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [particleCount, interactive, isDark]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-0 ${className}`}
      aria-hidden="true"
    />
  );
};

export default CosmicParticleField;
