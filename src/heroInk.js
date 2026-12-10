import { readThemeColor } from './theme';

const TAU = Math.PI * 2;
const clamp = value => Math.max(0, Math.min(1, value));
const easeOut = value => 1 - (1 - value) ** 3;

export function createHeroInk(canvas, bounds, center) {
  const paint = canvas.getContext('2d');
  const sampler = document.createElement('canvas');
  const mask = sampler.getContext('2d', { willReadFrequently: true });
  if (!paint || !mask) return null;

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const mobile = bounds.width <= 600;
  const ink = readThemeColor('primary', canvas);
  const letterColor = readThemeColor('text', canvas);
  const highlight = readThemeColor('primary-hover', canvas);
  const shade = readThemeColor('primary-active', canvas);
  const radius = Math.max(32, Math.min(83, bounds.width * .08));
  const depth = radius * .21;
  const dropSize = mobile ? 10 : 14;
  const shape = angle => 1 + .15 * Math.sin(angle * 3 + .6) + .12 * Math.cos(angle * 7 + 1.2);
  canvas.width = Math.ceil(bounds.width * dpr);
  canvas.height = Math.ceil(bounds.height * dpr);
  paint.setTransform(dpr, 0, 0, dpr, 0, 0);

  const splashes = Array.from({ length: mobile ? 19 : 29 }, () => ({
    direction: Math.random() * TAU,
    reach: radius * (.63 + Math.random() * .86),
    lift: radius * (.25 + Math.random() * .55),
    size: 1.25 + Math.random() * 3.8,
    delay: Math.random() * .1,
  }));
  const clear = () => paint.clearRect(0, 0, bounds.width, bounds.height);

  function drop(progress) {
    clear();
    const y = center.y - (center.y + 30) * (1 - progress ** 1.75);
    const stretch = 1 + progress * .6;
    const w = dropSize * (1 - progress * .22);
    const h = dropSize * 2 * stretch;
    paint.save();
    paint.translate(center.x, y);
    paint.fillStyle = ink;
    paint.beginPath();
    paint.moveTo(0, -h);
    paint.bezierCurveTo(w * .28, -h * .62, w, -h * .49, w, -h * .31);
    paint.bezierCurveTo(w, h * .09, -w, h * .09, -w, -h * .31);
    paint.bezierCurveTo(-w, -h * .49, -w * .28, -h * .62, 0, -h);
    paint.fill();
    paint.fillStyle = highlight;
    paint.globalAlpha = .7;
    paint.beginPath();
    paint.ellipse(-w * .41, -h * .29, w * .17, h * .14, .23, 0, TAU);
    paint.fill();
    paint.restore();
  }

  function puddle(spread, splash = 0) {
    const width = radius * spread;
    const height = depth * spread + splash * 5;
    const points = Array.from({ length: 40 }, (_, i) => {
      const a = i / 40 * TAU;
      const r = shape(a);
      const crown = Math.sin(a) < 0 ? splash * (Math.sin(a * 9) ** 6) * radius * .26 : 0;
      return [center.x + Math.cos(a) * width * r, center.y + Math.sin(a) * height * r - crown];
    });
    const tint = paint.createLinearGradient(0, center.y - height - splash * 12, 0, center.y + height);
    tint.addColorStop(0, highlight);
    tint.addColorStop(.42, ink);
    tint.addColorStop(1, shade);
    paint.fillStyle = tint;
    paint.beginPath();
    const last = points.at(-1);
    paint.moveTo((last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2);
    points.forEach(([x, y], index) => {
      const next = points[(index + 1) % points.length];
      paint.quadraticCurveTo(x, y, (x + next[0]) / 2, (y + next[1]) / 2);
    });
    paint.closePath();
    paint.fill();
  }

  function impact(progress) {
    clear();
    const spread = .24 + .76 * easeOut(progress);
    // The raised rim collapses much sooner than the puddle finishes spreading.
    const crown = Math.sin(Math.PI * clamp(progress / .39)) * (1 - progress) ** 2;
    puddle(spread, crown);
    for (const splash of splashes) {
      const t = clamp((progress - splash.delay) / (1 - splash.delay));
      if (t === 0 || t === 1) continue;
      const x = center.x + Math.cos(splash.direction) * splash.reach * (.18 + t);
      const y = center.y + Math.sin(splash.direction) * splash.reach * t * .25
        - 4 * splash.lift * t * (1 - t);
      const size = splash.size * (1 - t * .7);
      paint.globalAlpha = 1 - t ** 1.6;
      paint.fillStyle = t < .33 ? highlight : ink;
      paint.beginPath();
      paint.ellipse(x, y, size * (1.25 - t * .25), size * .67, splash.direction, 0, TAU);
      paint.fill();
    }
    paint.globalAlpha = 1;
  }

  function prepareName(label) {
    const rect = label.getBoundingClientRect();
    sampler.width = Math.ceil(rect.width) + 4;
    sampler.height = Math.ceil(rect.height) + 4;
    const style = getComputedStyle(label);
    mask.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    mask.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    const metrics = mask.measureText(label.textContent);
    const size = parseFloat(style.fontSize);
    const ascent = metrics.fontBoundingBoxAscent ?? size * .8;
    const descent = metrics.fontBoundingBoxDescent ?? size * .2;
    mask.fillText(label.textContent, 2, 2 + (rect.height + ascent - descent) / 2, rect.width);
    const { data } = mask.getImageData(0, 0, sampler.width, sampler.height);
    const pitch = mobile ? 2 : 3;
    const pixels = [];
    for (let y = 0; y < sampler.height; y += pitch) {
      for (let x = 0; x < sampler.width; x += pitch) {
        if (data[4 * (y * sampler.width + x) + 3] < 80) continue;
        const a = Math.random() * TAU;
        // Each letter pixel starts inside the same organic shape drawn for the puddle.
        const r = Math.sqrt(Math.random()) * shape(a) * .96;
        pixels.push({
          fromX: center.x + Math.cos(a) * radius * r,
          fromY: center.y + Math.sin(a) * depth * r,
          toX: rect.left - bounds.left + x - 2,
          toY: rect.top - bounds.top + y - 2,
          delay: Math.random() * .25,
          size: pitch * (.85 + Math.random() * .4),
        });
      }
    }
    if (!pixels.length) return null;
    return progress => {
      clear();
      if (progress < .24) {
        paint.globalAlpha = 1 - progress / .24;
        puddle(1);
        paint.globalAlpha = 1;
      }
      paint.fillStyle = letterColor;
      for (const pixel of pixels) {
        const t = easeOut(clamp((progress - pixel.delay) / (1 - pixel.delay)));
        const x = pixel.fromX + (pixel.toX - pixel.fromX) * t;
        const y = pixel.fromY + (pixel.toY - pixel.fromY) * t;
        const width = pixel.size * (1.45 - t * .45);
        paint.fillRect(x, y, width, width);
      }
    };
  }

  return { drop, impact, prepareName, clear };
}
