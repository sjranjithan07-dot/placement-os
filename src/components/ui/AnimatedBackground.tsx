import React, { useEffect, useRef } from 'react';

interface FloatingOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: [number, number, number];
  opacity: number;
  phase: number;
  phaseSpeed: number;
}

function createOrb(width: number, height: number): FloatingOrb {
  const colors: [number, number, number][] = [
    [99, 102, 241],   // indigo
    [124, 58, 237],   // violet
    [139, 92, 246],   // purple
    [6, 182, 212],    // cyan
    [79, 70, 229],    // electric blue
    [167, 139, 250],  // lavender
  ];
  const color = colors[Math.floor(Math.random() * colors.length)];
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
    radius: Math.random() * 160 + 60,
    color,
    opacity: Math.random() * 0.18 + 0.06,
    phase: Math.random() * Math.PI * 2,
    phaseSpeed: (Math.random() * 0.008 + 0.003),
  };
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  opacity: number;
  color: [number, number, number];
}

function createParticle(width: number, height: number): Particle {
  const colors: [number, number, number][] = [
    [99, 102, 241], [124, 58, 237], [139, 92, 246], [6, 182, 212],
  ];
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    r: Math.random() * 1.8 + 0.5,
    opacity: Math.random() * 0.6 + 0.2,
    color: colors[Math.floor(Math.random() * colors.length)],
  };
}

export const AnimatedBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbsRef = useRef<FloatingOrb[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ORB_COUNT = 10;
    const PARTICLE_COUNT = 70;
    const MAX_LINK = 130;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    orbsRef.current = Array.from({ length: ORB_COUNT }, () => createOrb(canvas.width, canvas.height));
    particlesRef.current = Array.from({ length: PARTICLE_COUNT }, () => createParticle(canvas.width, canvas.height));

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Draw dark base
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, w, h);

      // ── Draw glowing orbs ──
      for (const orb of orbsRef.current) {
        orb.phase += orb.phaseSpeed;
        orb.x += orb.vx;
        orb.y += orb.vy;

        // Pulsing opacity
        const pulse = orb.opacity + Math.sin(orb.phase) * 0.04;

        // Bounce off walls
        if (orb.x < -orb.radius) orb.x = w + orb.radius;
        if (orb.x > w + orb.radius) orb.x = -orb.radius;
        if (orb.y < -orb.radius) orb.y = h + orb.radius;
        if (orb.y > h + orb.radius) orb.y = -orb.radius;

        const [r, g, b] = orb.color;
        const grd = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
        grd.addColorStop(0, `rgba(${r},${g},${b},${pulse})`);
        grd.addColorStop(0.4, `rgba(${r},${g},${b},${pulse * 0.5})`);
        grd.addColorStop(1, `rgba(${r},${g},${b},0)`);

        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
      }

      // ── Draw particle constellation ──
      const particles = particlesRef.current;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
      }

      // Draw links
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_LINK) {
            const alpha = (1 - dist / MAX_LINK) * 0.15;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(99,102,241,${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Draw dots
      for (const p of particles) {
        const [r, g, b] = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${p.opacity})`;
        ctx.fill();

        // Mini glow
        const g2 = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g2.addColorStop(0, `rgba(${r},${g},${b},${p.opacity * 0.3})`);
        g2.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        ctx.fillStyle = g2;
        ctx.fill();
      }

      // ── Subtle vignette ──
      const vig = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
      vig.addColorStop(0, 'rgba(5,5,7,0)');
      vig.addColorStop(1, 'rgba(5,5,7,0.6)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    };

    let isRunning = false;
    let isVisible = !document.hidden;
    let isIntersecting = true;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = mediaQuery.matches;

    const start = () => {
      if (isRunning || prefersReducedMotion || !isVisible || !isIntersecting) return;
      isRunning = true;
      rafRef.current = requestAnimationFrame(draw);
    };

    const stop = () => {
      isRunning = false;
      cancelAnimationFrame(rafRef.current);
    };

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) start();
      else stop();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(([entry]) => {
        isIntersecting = entry.isIntersecting;
        if (isIntersecting) start();
        else stop();
      }, { threshold: 0.01 });
      observer.observe(canvas);
    }

    const handleReduced = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) stop();
      else start();
    };
    mediaQuery.addEventListener('change', handleReduced);

    if (prefersReducedMotion) {
      // Draw static frame once
      draw();
      stop();
    } else {
      start();
    }

    window.addEventListener('resize', resize);

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      mediaQuery.removeEventListener('change', handleReduced);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 w-full h-full -z-10"
    />
  );
};

export default AnimatedBackground;
