import gsap from 'gsap';
import { createRainStreams, advanceRainStream, RAIN_TRAIL_LENGTH } from './rainStream';
import { createHeroPortrait } from './heroPortrait';
import { readThemeColor } from './theme';

const RAIN_DENSITY_MULTIPLIER = 1.5;
const RAIN_CONTENT_DIMMING = 0.9;

// Independent Canvas 2D implementation. No React Bits Pro source is used.
function createRain(canvas, root, reducedMotion, portrait) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { resize() {}, sync() {}, dispose() {} };
  const green = readThemeColor('primary', canvas);
  const head = readThemeColor('primary-hover', canvas);
  // Bloom is composited once per frame from a smaller, blurred rain buffer.
  // Keep the original glyphs sharp underneath the additive light.
  const bloom = document.createElement('canvas');
  const bloomCtx = bloom.getContext('2d');
  const halo = document.createElement('canvas');
  const haloCtx = halo.getContext('2d');
  const contentMask = document.createElement('canvas');
  const maskCtx = contentMask.getContext('2d');
  const portraitMask = document.createElement('canvas');
  const portraitMaskCtx = portraitMask.getContext('2d');
  const portraitCanvas = root.querySelector('.hero__portrait');
  let portraitOutline = null;
  let maskCheckedAt = -Infinity;
  let maskKey = '';
  let width = 0;
  let height = 0;
  let streams = [];
  let frame = 0;
  let last = 0;
  let visible = true;
  let disposed = false;
  let pixelRatio = 1;
  const glyphCache = new Map();
  function glyphSprite(glyph) {
    if (glyphCache.has(glyph)) return glyphCache.get(glyph);
    const padding = 68;
    const image = document.createElement('canvas');
    const w = 12 + padding * 2, h = 20 + padding * 2;
    image.width = Math.ceil(w * pixelRatio);
    image.height = Math.ceil(h * pixelRatio);
    const paint = image.getContext('2d');
    paint.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    paint.font = '12px "Courier New", monospace';
    paint.fillStyle = head;
    paint.shadowColor = green;
    paint.shadowBlur = 12;
    paint.fillText(glyph, padding, padding + 14);
    const sprite = { image, x: padding, y: padding + 14, w, h };
    glyphCache.set(glyph, sprite);
    return sprite;
  }
  function paintGlyph(glyph, x, y) {
    const sprite = glyphSprite(glyph);
    ctx.drawImage(sprite.image, x - sprite.x, y - sprite.y, sprite.w, sprite.h);
  }

  function dimBehindContent() {
    if (!maskCtx) return;
    const now = performance.now();
    if (now - maskCheckedAt > 150) {
      maskCheckedAt = now;
      const rootRect = root.getBoundingClientRect();
      const elements = [
        ...root.querySelectorAll('.hero__content, .hero__wordmark, .scroll-cue'),
        ...document.querySelectorAll('.site-header__brand, .site-header__link'),
      ];
      const regions = elements.map(element => {
        const rect = element.getBoundingClientRect();
        return { x: rect.left - rootRect.left, y: rect.top - rootRect.top,
          w: rect.width, h: rect.height, round: element.classList.contains('scroll-cue') };
      });
      const key = regions.map(r => [r.x, r.y, r.w, r.h].map(Math.round).join(',')).join(';');
      if (key !== maskKey) {
        maskKey = key;
        const ratio = contentMask.width / width;
        maskCtx.setTransform(1, 0, 0, 1, 0, 0);
        maskCtx.clearRect(0, 0, contentMask.width, contentMask.height);
        maskCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
        maskCtx.filter = `blur(${12 * ratio}px)`;
        maskCtx.fillStyle = '#000';
        for (const r of regions) {
          maskCtx.beginPath();
          maskCtx.roundRect(r.x - 10, r.y - 8, r.w + 20, r.h + 16, r.round ? Math.min(r.w, r.h) / 2 : 12);
          maskCtx.fill();
        }
      }
    }
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = RAIN_CONTENT_DIMMING;
    ctx.drawImage(contentMask, 0, 0, width, height);
    ctx.restore();
  }

  function fadeNearPortrait() {
    const outline = portrait?.outline;
    if (!portraitMaskCtx || !portrait?.ready || !outline) return;
    if (outline !== portraitOutline) {
      portraitOutline = outline;
      const scale = portraitMask.width / width;
      portraitMaskCtx.setTransform(1, 0, 0, 1, 0, 0);
      portraitMaskCtx.clearRect(0, 0, portraitMask.width, portraitMask.height);
      portraitMaskCtx.setTransform(scale, 0, 0, scale, 0, 0);
      const heroBounds = root.getBoundingClientRect();
      const portraitBounds = portraitCanvas.getBoundingClientRect();
      portraitMaskCtx.translate(portraitBounds.left - heroBounds.left, portraitBounds.top - heroBounds.top);
      portraitMaskCtx.fillStyle = '#000';
      portraitMaskCtx.strokeStyle = '#000';
      portraitMaskCtx.lineJoin = 'round';
      // Cache a narrow feather outside the silhouette, with a fully clear
      // safety margin just before the rain reaches the portrait pixels.
      portraitMaskCtx.filter = `blur(${8 * scale}px)`;
      portraitMaskCtx.lineWidth = 16;
      portraitMaskCtx.fill(outline);
      portraitMaskCtx.stroke(outline);
      portraitMaskCtx.filter = 'none';
      portraitMaskCtx.lineWidth = 8;
      portraitMaskCtx.fill(outline);
      portraitMaskCtx.stroke(outline);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = portrait.rainOcclusion;
    ctx.drawImage(portraitMask, 0, 0, width, height);
    ctx.restore();
  }

  function draw(delta = 0) {
    ctx.clearRect(0, 0, width, height);
    ctx.font = '12px "Courier New", monospace';
    for (const stream of streams) {
      if (stream.alpha === 0) continue;
      advanceRainStream(stream, delta, height);
      if (stream.y < -68) continue;
      ctx.shadowBlur = 0;
      ctx.fillStyle = green;
      for (let i = 0; i < stream.trail.length; i++) {
        ctx.globalAlpha = (0.3 + 0.7 * (i + 1) / RAIN_TRAIL_LENGTH) * stream.alpha;
        ctx.fillText(stream.trail[i].glyph, stream.x, stream.trail[i].y);
      }
      // A single glowing draw per stream keeps the dense background affordable.
      ctx.globalAlpha = 1;
      paintGlyph(stream.headGlyph, stream.x, stream.y);
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    if (bloomCtx) {
      bloomCtx.clearRect(0, 0, bloom.width, bloom.height);
      bloomCtx.filter = 'blur(2.5px)';
      bloomCtx.drawImage(canvas, 0, 0, bloom.width, bloom.height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = .38;
      ctx.drawImage(bloom, 0, 0, width, height);
      if (haloCtx) {
        haloCtx.clearRect(0, 0, halo.width, halo.height);
        haloCtx.filter = `blur(${12 * halo.width / width}px)`;
        haloCtx.drawImage(bloom, 0, 0);
        ctx.globalAlpha = .2;
        ctx.drawImage(halo, 0, 0, width, height);
      }
      ctx.restore();
    }
    // Attenuate both glyphs and their light, with soft cached edges around content.
    dimBehindContent();
    fadeNearPortrait();
  }

  function resize() {
    ({ width, height } = root.getBoundingClientRect());
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    pixelRatio = dpr;
    glyphCache.clear();
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = width < 600;
    const bloomScale = mobile ? 0.4 : 0.5;
    bloom.width = Math.max(1, Math.round(width * bloomScale));
    bloom.height = Math.max(1, Math.round(height * bloomScale));
    halo.width = bloom.width;
    halo.height = bloom.height;
    contentMask.width = bloom.width;
    contentMask.height = bloom.height;
    portraitMask.width = bloom.width;
    portraitMask.height = bloom.height;
    portraitOutline = null;
    maskKey = '';
    maskCheckedAt = -Infinity;
    const baseSpacing = mobile ? 26 : 20;
    const columns = Math.round(Math.ceil(width / baseSpacing) * RAIN_DENSITY_MULTIPLIER);
    const spacing = width / columns;
    streams = createRainStreams(columns, spacing, height);
    draw();
  }

  function tick(now) {
    frame = 0;
    draw(last ? Math.min((now - last) / 1000, 0.1) : 0);
    last = now;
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


// The intro animates only the portrait and wordmark. The offer and links stay interactive.
export function createHeroAnimation(root) {
  const rainCanvas = root.querySelector('.hero__rain');
  const portraitCanvas = root.querySelector('.hero__portrait');
  const intro = root.querySelector('.hero-intro');
  const rod = intro.querySelector('.hero-intro__rod');
  const letters = intro.querySelectorAll('.hero-intro__name span');
  const wordmark = root.querySelector('.hero__wordmark');
  const titleEffect = wordmark.querySelector('.tech-text');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const decoding = { progress: 0 };
  const portraitReveal = { progress: 0 };
  let timeline, rain, portrait;
  let finished = false;

  const updateDecode = () => titleEffect?.dispatchEvent(new CustomEvent('techtext:decode', {
    detail: { from: 'CHRIS', progress: decoding.progress },
  }));

  const finish = () => {
    if (finished) return;
    finished = true;
    timeline?.kill();
    gsap.set(intro, { autoAlpha: 0 });
    gsap.set(wordmark, { clearProps: 'opacity' });
    decoding.progress = 1;
    updateDecode();
    portrait?.draw(1);
    root.dataset.introState = 'complete';
  };

  const onMotionChange = () => {
    if (motion.matches) finish();
    rain?.sync();
  };

  try {
    portrait = createHeroPortrait(portraitCanvas);
    rain = createRain(rainCanvas, root, motion, portrait);
    if (motion.matches) finish();
    else {
      root.dataset.introState = 'playing';
      gsap.set(intro, { autoAlpha: 1 });
      gsap.set(wordmark, { opacity: .48 });
      timeline = gsap.timeline({ onComplete: finish });
      timeline
        .fromTo(rod, { y: -160, rotation: -18 }, { y: 0, rotation: 0, duration: .38, ease: 'power2.in' })
        .fromTo(letters, { opacity: 0, y: 24, rotationY: -65 }, {
          opacity: 1, y: 0, rotationY: 0, stagger: .1, duration: .34, ease: 'back.out(1.4)',
        }, .3)
        .to(rod, { opacity: 0, rotate: 40, duration: .22 }, .44)
        .to(wordmark, { opacity: 1, duration: .6 }, .75)
        .to(letters, { opacity: 0, y: -12, duration: .4 }, .82)
        .to(decoding, { progress: 1, duration: .75, ease: 'none', onUpdate: updateDecode }, .8)
        .to(portraitReveal, {
          progress: 1, duration: 1.3, ease: 'none',
          onUpdate: () => portrait?.draw(portraitReveal.progress),
        }, .38);
    }
  } catch (error) {
    console.warn('Intro indisponível. A oferta continua visível.', error);
    finish();
  }

  motion.addEventListener('change', onMotionChange);
  const observer = new ResizeObserver(() => {
    rain?.resize();
    portrait?.resize();
  });
  observer.observe(root);
  observer.observe(portraitCanvas);
  return {
    dispose() {
      timeline?.kill();
      rain?.dispose();
      portrait?.dispose();
      observer.disconnect();
      motion.removeEventListener('change', onMotionChange);
    },
  };
}
