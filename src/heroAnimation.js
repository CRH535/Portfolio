import gsap from 'gsap';
import { createRainStreams, advanceRainStream, RAIN_TRAIL_LENGTH } from './rainStream';
import { createHeroPortrait } from './heroPortrait';

const RAIN_OPACITY = 1;
const RAIN_DENSITY_MULTIPLIER = 1.5;
const RAIN_BLOOM_STRENGTH = 2;
const RAIN_CONTENT_DIMMING = 0.38;

// Independent Canvas 2D implementation. No React Bits Pro source is used.
function createRain(canvas, root, reducedMotion, portrait) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { resize() {}, sync() {}, dispose() {} };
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
    paint.fillStyle = '#ffffff';
    paint.shadowColor = '#d4ffe0';
    paint.shadowBlur = 44;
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
        ...root.querySelectorAll('.hero__title-wordmark, .hero__tagline, .hero__actions a, .scroll-cue'),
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
      ctx.fillStyle = '#55ff8a';
      for (let i = 0; i < stream.trail.length; i++) {
        ctx.globalAlpha = (0.3 + 0.7 * (i + 1) / RAIN_TRAIL_LENGTH) * stream.alpha;
        ctx.fillText(stream.trail[i].glyph, stream.x, stream.trail[i].y);
      }
      // A single glowing draw per stream keeps the dense background affordable.
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 1;
      paintGlyph(stream.headGlyph, stream.x, stream.y);
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    if (bloomCtx) {
      bloomCtx.clearRect(0, 0, bloom.width, bloom.height);
      // Raise light exposure before spreading it, so bloom is visibly luminous.
      bloomCtx.filter = `brightness(${8 * RAIN_BLOOM_STRENGTH}) blur(2.5px)`;
      bloomCtx.drawImage(canvas, 0, 0, bloom.width, bloom.height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1;
      ctx.drawImage(bloom, 0, 0, width, height);
      ctx.drawImage(bloom, 0, 0, width, height);
      ctx.drawImage(bloom, 0, 0, width, height);
      ctx.drawImage(bloom, 0, 0, width, height);
      // A second, wider halo adds stronger bloom around the sharp glyphs.
      if (haloCtx) {
        haloCtx.clearRect(0, 0, halo.width, halo.height);
        haloCtx.filter = `blur(${18 * halo.width / width}px) brightness(3.5)`;
        haloCtx.drawImage(bloom, 0, 0);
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
    const active = !disposed && visible && !document.hidden && !reducedMotion.matches && root.dataset.introState === 'complete';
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


// Decorative intro; the accessible final HTML keeps its layout throughout.
export function createHeroAnimation(root) {
  const rainCanvas = root.querySelector('.hero__rain');
  const intro = root.querySelector('.hero-intro');
  const rod = intro.querySelector('.hero-intro__rod');
  const name = intro.querySelector('.hero-intro__name');
  const title = root.querySelector('.hero__title');
  const titleEffect = title.querySelector('.tech-text');
  const decoding = { progress: 0 };
  const updateDecode = () => titleEffect?.dispatchEvent(new CustomEvent('techtext:decode', {
    detail: { from: name.textContent.trim(), progress: decoding.progress },
  }));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const portraitReveal = { progress: 0 };
  let timeline, rain, rainReveal, portrait;
  let unlockScroll;
  let disposed = false, finished = false;
  function lockScroll() {
    const x = window.scrollX, y = window.scrollY;
    const body = document.body;
    const saved = ['position', 'top', 'left', 'right', 'width'].map(key => [key, body.style[key]]);
    const overflow = document.documentElement.style.overflow;
    const followingSections = [...document.querySelectorAll('.post-home, #contact')];
    const previousInert = followingSections.map(element => element.inert);
    document.documentElement.style.overflow = 'hidden';
    Object.assign(body.style, { position: 'fixed', top: `${-y}px`, left: '0', right: '0', width: '100%' });
    followingSections.forEach(element => { element.inert = true; });
    unlockScroll = () => {
      saved.forEach(([key, value]) => { body.style[key] = value; });
      document.documentElement.style.overflow = overflow;
      followingSections.forEach((element, index) => { element.inert = previousInert[index]; });
      window.scrollTo(x, y);
      unlockScroll = null;
    };
  }
  function finish() {
    if (disposed || finished) return;
    finished = true;
    timeline?.kill();
    decoding.progress = 1;
    updateDecode();
    gsap.set(title, { opacity: 1, clearProps: 'transform,clipPath' });
    gsap.set(intro, { autoAlpha: 0 });
    if (!portrait?.ready || portraitReveal.progress < 1) portrait?.draw(1);
    root.dataset.introState = 'complete';
    rain?.sync();
    unlockScroll?.();
    if (motion.matches) gsap.set(rainCanvas, { opacity: RAIN_OPACITY });
    else rainReveal = gsap.to(rainCanvas, { opacity: RAIN_OPACITY, duration: 0.85, ease: 'sine.out' });
  }
  function onMotionChange() {
    if (motion.matches) {
      finish();
      rainReveal?.kill();
      gsap.set(rainCanvas, { opacity: RAIN_OPACITY });
    }
    rain?.sync();
  }
  try {
    portrait = createHeroPortrait(root.querySelector('.hero__portrait'));
    rain = createRain(rainCanvas, root, motion, portrait);
    if (motion.matches) finish();
    else {
      root.dataset.introState = 'playing';
      rain?.sync();
      lockScroll();
      const rootRect = root.getBoundingClientRect();
      const nameRect = name.getBoundingClientRect();
      const titleRect = title.getBoundingClientRect();
      const letters = [...name.children];
      const letterRects = letters.map(letter => letter.getBoundingClientRect());
      const centerX = rootRect.width / 2;
      const centerY = rootRect.height / 2;
      gsap.set(title, { opacity: 0 });
      gsap.set(rainCanvas, { opacity: 0 });
      gsap.set(intro, { autoAlpha: 1 });
      gsap.set(letters, { opacity: 0, y: 35, rotationY: -75, rotation: -12 });
      // Animate the actual final heading, including its TechText canvas.
      // No duplicate wordmark or crossfade is needed at the handoff.
      const introScale = Math.min(112, Math.max(38, rootRect.width * 0.08)) / parseFloat(getComputedStyle(title).fontSize);
      gsap.set(title, {
        x: rootRect.left + centerX - (titleRect.left + titleRect.width / 2),
        y: rootRect.top + centerY - (titleRect.top + titleRect.height / 2),
        scale: introScale,
        clipPath: 'inset(0 100% 0 0)',
        transformOrigin: '50% 50%',
      });
      gsap.set(rod, { x: 0, y: -centerY - 100, rotation: -12, opacity: 1 });
      timeline = gsap.timeline({ onComplete: finish });
      timeline.to(rod, { y: 0, rotation: 0, duration: 0.65, ease: 'power2.in' })
        .to(rod, { y: -22, rotation: 75, duration: 0.22, ease: 'power2.out' })
        .to(rod, { x: nameRect.left - rootRect.left - centerX - 20, y: 0, rotation: -25, duration: 0.28, ease: 'power2.inOut' });
      letters.forEach((letter, i) => {
        const r = letterRects[i];
        const at = 1.12 + i * 0.14;
        timeline.to(letter, { opacity: 1, y: 0, rotationY: 0, rotation: 0, duration: 0.38, ease: 'back.out(1.4)' }, at)
          .to(rod, { x: r.right - rootRect.left - centerX + 16, rotation: i % 2 ? -45 : 55, duration: 0.2, ease: 'power1.inOut' }, at);
      });
      timeline.to(rod, { opacity: 0, scaleY: 0.2, duration: 0.2 }, 1.85)
        .call(updateDecode, [], 2.15)
        .set(letters, { opacity: 0 }, 2.15)
        .set(title, { opacity: 1, clipPath: 'inset(0 0% 0 0)' }, 2.15)
        .to(decoding, { progress: 1, duration: 0.85, ease: 'none', onUpdate: updateDecode }, 2.15)
        .to(title, {
          x: 0, y: 0, scale: 1,
          duration: 0.85, ease: 'power3.inOut',
        }, 3.08)
        .call(() => {
          if (!portrait?.ready) finish();
        })
        .to(portraitReveal, {
          progress: 1,
          duration: 1.15,
          ease: 'none',
          onUpdate: () => portrait?.draw(portraitReveal.progress),
        });
    }
  } catch (error) {
    console.warn('Intro unavailable; HTML content preserved.', error);
    finish();
  }
  motion.addEventListener('change', onMotionChange);
  let previous = root.getBoundingClientRect();
  const resizeObserver = new ResizeObserver(() => {
    const rect = root.getBoundingClientRect();
    if (Math.abs(rect.width - previous.width) > 1 || Math.abs(rect.height - previous.height) > 1) {
      previous = rect;
      if (!finished) finish();
      rain?.resize();
      portrait?.resize();
    }
  });
  resizeObserver.observe(root);
  return { finish, dispose() {
    disposed = true;
    timeline?.kill();
    rainReveal?.kill();
    unlockScroll?.();
    rain?.dispose();
    portrait?.dispose();
    resizeObserver.disconnect();
    motion.removeEventListener('change', onMotionChange);
  } };
}
