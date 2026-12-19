import { useEffect, useRef } from 'react';
import { readThemeColor } from '../theme';
import { startWhenVisible } from '../startWhenVisible';

export default function CardParticles() {
  const ref = useRef(null);

  useEffect(() => startWhenVisible(ref.current, () => {
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    if (!context) return;
    const color = readThemeColor('effect-highlight', canvas);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const compact = matchMedia('(max-width: 700px), (pointer: coarse)');
    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;
    let last = 0;
    let visible = false;

    function paint(now) {
      const dt = !motion.matches && last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        particle.x = (particle.x + particle.vx * dt + width) % width;
        particle.y = (particle.y + particle.vy * dt + height) % height;
        const twinkle = 0.55 + 0.45 * Math.sin((motion.matches ? 0 : now * 0.001) * particle.rate + particle.phase);
        context.globalAlpha = twinkle;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    }

    function tick(now) {
      if (!compact.matches || now - last >= 30) paint(now);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (!visible || document.hidden) return;
      paint(performance.now());
      if (!motion.matches) frame = requestAnimationFrame(tick);
    }

    function resize() {
      ({ width, height } = canvas.getBoundingClientRect());
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio || 1, compact.matches ? 1 : 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.fillStyle = color;
      particles = Array.from({ length: Math.min(140, Math.max(28, Math.round(width * height / 1400))) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 5,
        vy: -2 - Math.random() * 5,
        size: 0.5 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rate: 1.2 + Math.random() * 2.4,
      }));
      sync();
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const observer = new ResizeObserver(resize);
    intersection.observe(canvas);
    observer.observe(canvas);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }), []);

  return <canvas ref={ref} className="contact__particles" aria-hidden="true" />;
}
