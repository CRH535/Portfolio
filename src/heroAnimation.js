import gsap from 'gsap';
import { createRainStream, advanceRainStream, RAIN_TRAIL_LENGTH } from './rainStream';

const random = (min, max) => min + Math.random() * (max - min);
const RAIN_OPACITY = 1;
const RAIN_DENSITY_MULTIPLIER = 1.5;

// Independent Canvas 2D implementation. No React Bits Pro source is used.
function createRain(canvas, root, reducedMotion) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { resize() {}, sync() {}, dispose() {} };
  // Bloom is composited once per frame from a smaller, blurred rain buffer.
  // Keep the original glyphs sharp underneath the additive light.
  const bloom = document.createElement('canvas');
  const bloomCtx = bloom.getContext('2d');
  let width = 0;
  let height = 0;
  let streams = [];
  let frame = 0;
  let last = 0;
  let visible = true;
  let disposed = false;

  function draw(delta = 0) {
    ctx.clearRect(0, 0, width, height);
    ctx.font = '12px "Courier New", monospace';
    for (const stream of streams) {
      if (stream.alpha === 0) continue;
      advanceRainStream(stream, delta, height);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#55ff8a';
      for (let i = 0; i < stream.trail.length; i++) {
        ctx.globalAlpha = (0.3 + 0.7 * (i + 1) / RAIN_TRAIL_LENGTH) * stream.alpha;
        ctx.fillText(stream.trail[i].glyph, stream.x, stream.trail[i].y);
      }
      // A single glowing draw per stream keeps the dense background affordable.
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 1;
      ctx.shadowColor = '#d4ffe0';
      ctx.shadowBlur = 44;
      ctx.fillText(stream.headGlyph, stream.x, stream.y);
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    if (bloomCtx) {
      bloomCtx.clearRect(0, 0, bloom.width, bloom.height);
      // Raise light exposure before spreading it, so bloom is visibly luminous.
      bloomCtx.filter = 'brightness(8) blur(2.5px)';
      bloomCtx.drawImage(canvas, 0, 0, bloom.width, bloom.height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1;
      ctx.drawImage(bloom, 0, 0, width, height);
      ctx.drawImage(bloom, 0, 0, width, height);
      ctx.drawImage(bloom, 0, 0, width, height);
      ctx.drawImage(bloom, 0, 0, width, height);
      // A second, wider halo adds stronger bloom around the sharp glyphs.
      ctx.filter = 'blur(18px) brightness(3.5)';
      ctx.globalAlpha = 1;
      ctx.drawImage(bloom, 0, 0, width, height);
      ctx.restore();
    }
  }

  function resize() {
    ({ width, height } = root.getBoundingClientRect());
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = width < 600;
    const bloomScale = mobile ? 0.4 : 0.5;
    bloom.width = Math.max(1, Math.round(width * bloomScale));
    bloom.height = Math.max(1, Math.round(height * bloomScale));
    const baseSpacing = mobile ? 26 : 20;
    const columns = Math.round(Math.ceil(width / baseSpacing) * RAIN_DENSITY_MULTIPLIER);
    const spacing = width / columns;
    streams = Array.from({ length: columns * 2 }, (_, i) => createRainStream({
      x: (i % columns) * spacing + 8,
      y: -random(17, 160),
      speed: random(30, 64),
      alpha: Math.random() < 0.9 ? random(0.8, 1) : 0,
      headInterval: random(0.09, 0.18),
    }));
    draw();
  }

  function tick(now) {
    frame = 0;
    if (now - last >= 33) {
      draw(last ? Math.min((now - last) / 1000, 0.1) : 0);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    const active = !disposed && visible && !document.hidden && !reducedMotion.matches;
    root.dataset.rainState = active ? 'running' : 'static';
    if (active) frame = requestAnimationFrame(tick);
    else draw();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio > 0;
    sync();
  }, { threshold: 0.001 });
  observer.observe(root);
  document.addEventListener('visibilitychange', sync);
  resize();
  sync();
  return {
    resize,
    sync,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    },
  };
}

// Sample the actual HTML's font, size, spacing and position, so the crossfade
// shares its geometry. No second visible text layout or hard-coded glyph map.
function textParticles(element, rootRect, width, height, mobile) {
  const mask = document.createElement('canvas');
  mask.width = Math.ceil(width);
  mask.height = Math.ceil(height);
  const ctx = mask.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D unavailable');
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.letterSpacing = style.letterSpacing;
  const text = element.textContent.trim();
  const metrics = ctx.measureText(text);
  const ascent = metrics.fontBoundingBoxAscent;
  const descent = metrics.fontBoundingBoxDescent;
  const baseline = rect.top - rootRect.top + (parseFloat(style.lineHeight) - ascent - descent) / 2 + ascent;
  ctx.fillStyle = style.color;
  if (element.hasAttribute('data-metallic-text')) {
    const gradient = ctx.createLinearGradient(0, rect.top - rootRect.top, 0, rect.bottom - rootRect.top);
    gradient.addColorStop(0, '#f1f3f6');
    gradient.addColorStop(0.48, '#c8cdd4');
    gradient.addColorStop(1, '#626d7d');
    ctx.fillStyle = gradient;
  }
  ctx.textAlign = 'center';
  ctx.fillText(text, rect.left - rootRect.left + (rect.width - parseFloat(style.paddingRight)) / 2, baseline);
  const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
  const step = element.tagName === 'H1' ? (mobile ? 4 : 5) : (mobile ? 2 : 3);
  const particles = [];
  for (let y = Math.max(0, Math.floor(rect.top - rootRect.top)); y < Math.min(height, rect.bottom - rootRect.top); y += step) {
    for (let x = 0; x < mask.width; x += step) {
      if (pixels[(y * mask.width + x) * 4 + 3] > 110) {
        const index = (y * mask.width + x) * 4;
        particles.push({ x: random(0, width), y: random(0, height), tx: x, ty: y, size: step * 0.7, delay: x / width * 0.15,
          color: `rgb(${pixels[index]}, ${pixels[index + 1]}, ${pixels[index + 2]})` });
      }
    }
  }
  return particles;
}

export function createHeroAnimation(root) {
  const canvas = root.querySelector('.hero__pixels');
  const rainCanvas = root.querySelector('.hero__rain');
  const texts = [...root.querySelectorAll('[data-pixel-text]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timeline;
  let render;
  let rain;
  let disposed = false;
  let finished = false;
  function finish() {
    if (disposed) return;
    finished = true;
    timeline?.kill();
    if (render) gsap.ticker.remove(render);
    gsap.set(texts, { opacity: 1 });
    gsap.set(canvas, { opacity: 0 });
    gsap.set(rainCanvas, { opacity: RAIN_OPACITY });
    root.dataset.introState = 'complete';
  }

  function onMotionChange() {
    if (motion.matches) finish();
    rain?.sync();
  }

  function onResize() {
    // Finish instead of replaying with stale targets after a layout change.
    if (!finished) finish();
    rain?.resize();
  }

  try {
    rain = createRain(rainCanvas, root, motion);
    const ctx = canvas.getContext('2d');
    if (!ctx || motion.matches) {
      finish();
    } else {
      const rect = root.getBoundingClientRect();
      const { width, height } = rect;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const groups = texts.map(el => textParticles(el, rect, width, height, width < 600));
      const state = { name: 0, subtitle: 0, textAlpha: 1 };
      gsap.set(texts, { opacity: 0 });
      gsap.set(canvas, { opacity: 1 });
      gsap.set(rainCanvas, { opacity: 0 });
      root.dataset.introState = 'playing';

      render = () => {
        ctx.clearRect(0, 0, width, height);
        groups.forEach((particles, group) => {
          ctx.fillStyle = group ? '#73e5d5' : '#f1f5f4';
          ctx.globalAlpha = state.textAlpha;
          for (const p of particles) {
            ctx.fillStyle = p.color;
            const progress = Math.max(0, Math.min(1, ((group ? state.subtitle : state.name) - p.delay) / 0.85));
            const eased = 1 - (1 - progress) ** 3;
            ctx.fillRect(p.x + (p.tx - p.x) * eased, p.y + (p.ty - p.y) * eased, p.size, p.size);
          }
        });
        ctx.globalAlpha = 1;
      };
      gsap.ticker.add(render);
      timeline = gsap.timeline({ onComplete: finish });
      timeline.to(state, { name: 1, duration: 1.05, ease: 'none' }, 0.15)
        .to(state, { subtitle: 1, duration: 0.95, ease: 'none' }, 0.8)
        .to(texts, { opacity: 1, duration: 0.4, ease: 'sine.inOut' }, 1.95)
        .to(state, { textAlpha: 0, duration: 0.4 }, 1.95)
        .to(rainCanvas, { opacity: RAIN_OPACITY, duration: 0.75 }, 2.05);
    }
  } catch (error) {
    console.warn('Intro indisponível; conteúdo HTML preservado.', error);
    finish();
  }

  motion.addEventListener('change', onMotionChange);
  const resizeObserver = new ResizeObserver(() => {
    // ResizeObserver also delivers an initial observation: ignore it.
    const rect = root.getBoundingClientRect();
    if (Math.abs(rect.width - previous.width) > 1 || Math.abs(rect.height - previous.height) > 1) {
      previous = rect;
      onResize();
    }
  });
  let previous = root.getBoundingClientRect();
  resizeObserver.observe(root);
  return {
    finish,
    dispose() {
      disposed = true;
      timeline?.kill();
      if (render) gsap.ticker.remove(render);
      rain?.dispose();
      resizeObserver.disconnect();
      motion.removeEventListener('change', onMotionChange);
    },
  };
}
