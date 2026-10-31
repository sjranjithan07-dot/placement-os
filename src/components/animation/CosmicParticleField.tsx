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

    // State tracking for visibility & off-screen pausing
    let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;
    let isIntersecting = true;
    let isRunning = false;
    let lastFrameTime = 0;

    // Accessibility & Hardware profile
    const mediaQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    let prefersReducedMotion = mediaQuery ? mediaQuery.matches : false;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const isLowPower = typeof navigator !== 'undefined' && (
      (navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency <= 4) ||
      isMobile
    );

    // Target frame rate: 30 FPS on mobile / low-power to cut battery & CPU by 50%, 60 FPS on desktop
    const frameInterval = isMobile ? 1000 / 30 : 1000 / 60;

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
    // Lightweight count on mobile: 10 particles maximum
    const baseCap = isMobile ? 10 : (isLowPower ? 18 : particleCount);
    const count = Math.min(baseCap, Math.floor((width * height) / (isMobile ? 50000 : (isLowPower ? 36000 : 18000))));

    for (let i = 0; i < count; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const baseRadius = Math.random() * 1.6 + 0.8;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isLowPower ? 0.2 : 0.4),
        vy: (Math.random() - 0.5) * (isLowPower ? 0.2 : 0.4),
        radius: baseRadius,
        baseRadius,
        color,
        alpha: isDark ? Math.random() * 0.5 + 0.2 : Math.random() * 0.4 + 0.3,
        pulseSpeed: Math.random() * 0.02 + 0.01,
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

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        stopLoop();
        drawStaticScene();
      } else {
        startLoop();
      }
    };

    if (mediaQuery) {
      mediaQuery.addEventListener('change', handleReducedMotionChange);
    }

    if (prefersReducedMotion) {
      drawStaticScene();
      return () => {
        window.removeEventListener('resize', handleResize);
        if (mediaQuery) {
          mediaQuery.removeEventListener('change', handleReducedMotionChange);
        }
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
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      window.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    }

    let tick = 0;

    const render = (currentTime: number) => {
      if (!isRunning) return;

      // Frame rate throttling for mobile/low-power
      const elapsed = currentTime - lastFrameTime;
      if (elapsed < frameInterval) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = currentTime - (elapsed % frameInterval);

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

        // Mouse gentle repel (desktop only)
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
        const currentAlpha = Math.max(0.15, p.alpha + pulse * 0.18);
        p.radius = p.baseRadius + pulse * 0.4;

        // Draw particle (no expensive shadowBlur on mobile)
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, p.radius), 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${currentAlpha})`;
        if (!isLowPower) {
          ctx.shadowColor = isDark ? `${p.color}0.8)` : `${p.color}0.35)`;
          ctx.shadowBlur = isDark ? p.radius * 3.5 : p.radius * 2;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();

        // Connect nearby particles with subtle constellations (skipped on mobile/low-power)
        if (!isLowPower) {
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const distSq = (p.x - p2.x) ** 2 + (p.y - p2.y) ** 2;
            const maxDist = 110;
            if (distSq < maxDist * maxDist) {
              const dist = Math.sqrt(distSq);
              const lineAlpha = (1 - dist / maxDist) * (isDark ? 0.16 : 0.2);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `${strokeBase}${lineAlpha})`;
              ctx.shadowBlur = 0;
              ctx.lineWidth = isDark ? 0.75 : 0.85;
              ctx.stroke();
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (isRunning || prefersReducedMotion || !isTabVisible || !isIntersecting) return;
      isRunning = true;
      lastFrameTime = performance.now();
      animationFrameId = requestAnimationFrame(render);
    };

    const stopLoop = () => {
      isRunning = false;
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    // Tab visibility handling: pause when browser tab is hidden/switched
    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // IntersectionObserver: pause when canvas is scrolled off-screen
    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          isIntersecting = entry.isIntersecting;
          if (isIntersecting) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(canvas);
    }

    // Start initially
    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (intersectionObserver) {
        intersectionObserver.disconnect();
      }
      if (mediaQuery) {
        mediaQuery.removeEventListener('change', handleReducedMotionChange);
      }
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
