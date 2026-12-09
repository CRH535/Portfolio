import portraitUrl from './assets/chris-portrait-serious.webp';

function findBackground(pixels, columns, rows) {
  const size = columns * rows;
  const background = new Uint8Array(size);
  const queue = new Int32Array(size);
  let count = 0;

  function visit(index) {
    if (background[index]) return;
    const offset = index * 4;
    const low = Math.min(pixels[offset], pixels[offset + 1], pixels[offset + 2]);
    const high = Math.max(pixels[offset], pixels[offset + 1], pixels[offset + 2]);
    if (low < 226 || high - low > 24) return;
    background[index] = 1;
    queue[count++] = index;
  }

  // Remove only light pixels connected to the edges. The white shirt stays intact.
  for (let x = 0; x < columns; x++) {
    visit(x);
    visit(size - columns + x);
  }
  for (let row = 0; row < rows; row++) {
    visit(row * columns);
    visit(row * columns + columns - 1);
  }
  for (let cursor = 0; cursor < count; cursor++) {
    const index = queue[cursor];
    const x = index % columns;
    if (x > 0) visit(index - 1);
    if (x < columns - 1) visit(index + 1);
    if (index >= columns) visit(index - columns);
    if (index + columns < size) visit(index + columns);
  }
  return background;
}

export function createHeroPortrait(canvas, onError) {
  const context = canvas?.getContext('2d');
  if (!context) return null;

  const image = new Image();
  const sampler = document.createElement('canvas');
  const sampleContext = sampler.getContext('2d', { willReadFrequently: true });
  if (!sampleContext) return null;

  let progress = null;
  let particles = [];
  let width = 0;
  let height = 0;
  let outline = null;
  const settled = document.createElement('canvas');
  const settledContext = settled.getContext('2d');
  if (!settledContext) return null;
  const root = canvas.closest('section');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pointer = null;
  let frame = 0;
  let previousTime = 0;
  let visible = true;
  let disposed = false;
  let scrollProgress = 0;

  function drawScroll() {
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      const amount = Math.max(0, Math.min(1, scrollProgress * 1.45 - particle.delay * 0.45));
      const spread = amount * amount;
      context.fillStyle = particle.color;
      context.globalAlpha = particle.alpha * (1 - amount) ** 1.2;
      context.fillRect(
        particle.x + particle.driftX * spread * 1.5,
        particle.y + particle.driftY * spread + height * 0.15 * spread,
        particle.size,
        particle.size,
      );
    }
    context.globalAlpha = 1;
  }

  function animate(now) {
    frame = 0;
    if (disposed || !visible || document.hidden || motion.matches || progress !== 1) return;
    if (scrollProgress > 0) {
      drawScroll();
      previousTime = 0;
      return;
    }
    const dt = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 1 / 60;
    previousTime = now;
    const ease = 1 - Math.exp(-dt / 0.09);
    let busy = false;
    let left = width, top = height, right = 0, bottom = 0;
    for (const particle of particles) {
      const dx = particle.x - (pointer?.x ?? -1e5);
      const dy = particle.y - (pointer?.y ?? -1e5);
      const distance = Math.hypot(dx, dy);
      const push = pointer && distance < 90 ? 26 * (1 - distance / 90) ** 2 : 0;
      const targetX = push * dx / Math.max(distance, 1);
      const targetY = push * dy / Math.max(distance, 1);
      const wasMoved = particle.offsetX !== 0 || particle.offsetY !== 0;
      particle.offsetX += (targetX - particle.offsetX) * ease;
      particle.offsetY += (targetY - particle.offsetY) * ease;
      if (Math.abs(targetX - particle.offsetX) + Math.abs(targetY - particle.offsetY) < 0.03) {
        particle.offsetX = targetX;
        particle.offsetY = targetY;
      } else busy = true;
      if (wasMoved || push > 0) {
        left = Math.min(left, particle.x - 30);
        top = Math.min(top, particle.y - 30);
        right = Math.max(right, particle.x + particle.size + 30);
        bottom = Math.max(bottom, particle.y + particle.size + 30);
      }
    }
    context.clearRect(0, 0, width, height);
    context.drawImage(settled, 0, 0, width, height);
    if (right > left) {
      context.save();
      context.beginPath();
      context.rect(left, top, right - left, bottom - top);
      context.clip();
      context.clearRect(left, top, right - left, bottom - top);
      for (const particle of particles) {
        if (particle.x + particle.size < left || particle.x > right || particle.y + particle.size < top || particle.y > bottom) continue;
        context.fillStyle = particle.color;
        context.globalAlpha = particle.alpha;
        context.fillRect(particle.x + particle.offsetX, particle.y + particle.offsetY, particle.size, particle.size);
      }
      context.restore();
    }
    if (busy) frame = requestAnimationFrame(animate);
    else previousTime = 0;
  }

  function wake() {
    if (!frame && !disposed && visible && !document.hidden && !motion.matches && progress === 1) frame = requestAnimationFrame(animate);
  }

  function move(event) {
    if (event.pointerType !== 'mouse' || motion.matches || progress !== 1 || scrollProgress > 0) return;
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    wake();
  }

  function reset() {
    pointer = null;
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    if (motion.matches || !visible || document.hidden) {
      particles.forEach(particle => { particle.offsetX = 0; particle.offsetY = 0; });
      if (progress === 1) draw(1);
    } else wake();
  }

  function onScroll() {
    scrollProgress = motion.matches ? 0 : Math.max(0, Math.min(1, -(root?.getBoundingClientRect().top ?? 0) / Math.max(1, height * 0.65)));
    particles.forEach(particle => { particle.offsetX = 0; particle.offsetY = 0; });
    reset();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    reset();
  });
  observer.observe(canvas);
  root?.addEventListener('pointermove', move, { passive: true });
  root?.addEventListener('pointerleave', reset);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
  motion.addEventListener('change', onScroll);

  function draw(value) {
    progress = value;
    if (!particles.length) return;
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      const local = (value - particle.delay) / (1 - particle.delay);
      if (local <= 0) continue;
      const remaining = (1 - local) ** 3;
      context.fillStyle = particle.color;
      context.globalAlpha = particle.alpha * Math.min(1, local * 3.5);
      context.fillRect(
        particle.x + particle.driftX * remaining,
        particle.y + particle.driftY * remaining,
        particle.size,
        particle.size,
      );
    }
    context.globalAlpha = 1;
    if (value === 1) {
      settled.width = canvas.width;
      settled.height = canvas.height;
      settledContext.drawImage(canvas, 0, 0);
    }
  }

  function resize() {
    if (!image.naturalWidth) return;
    ({ width, height } = canvas.getBoundingClientRect());
    if (!width || !height) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cropWidth = image.naturalWidth * 0.66;
    const cropHeight = image.naturalHeight * 0.966;
    const aspect = cropWidth / cropHeight;
    const mobile = width <= 600;
    const mobileBottom = height - Math.max(108, height * 0.17);
    const portraitHeight = mobile
      ? Math.min(mobileBottom - Math.max(76, height * 0.13), width * 1.08 / aspect)
      : Math.min(height * 1.15, width * 0.94 / aspect);
    const portraitWidth = portraitHeight * aspect;
    const left = (width - portraitWidth) / 2;
    const top = mobile ? mobileBottom - portraitHeight + 125 : Math.max(height * 0.14, height * 0.92 - portraitHeight);
    // Keep the grid and its gaps on physical pixels to avoid periodic dark seams.
    const pitch = Math.max(2, Math.round((mobile ? 2.5 : Math.max(3.3, portraitHeight / 215)) * 0.8 * dpr)) / dpr;
    const columns = Math.ceil(portraitWidth / pitch);
    const rows = Math.ceil(portraitHeight / pitch);
    sampler.width = columns;
    sampler.height = rows;
    sampleContext.drawImage(image, image.naturalWidth * 0.17, 0, cropWidth, cropHeight, 0, 0, columns, rows);
    const { data } = sampleContext.getImageData(0, 0, columns, rows);
    const background = findBackground(data, columns, rows);
    const edges = [];
    for (let row = 0; row < rows; row++) {
      let first = 0;
      let last = columns - 1;
      while (first < columns && background[row * columns + first]) first++;
      if (first === columns) continue;
      while (last > first && background[row * columns + last]) last--;
      edges.push({ left: left + first * pitch, right: left + (last + 1) * pitch, y: top + row * pitch });
    }
    // Use the same foreground samples as the pixels to trace the actual silhouette.
    outline = new Path2D();
    edges.forEach((edge, index) => {
      if (index === 0) outline.moveTo(edge.left, edge.y);
      else outline.lineTo(edge.left, edge.y);
    });
    for (let index = edges.length - 1; index >= 0; index--) {
      const edge = edges[index];
      outline.lineTo(edge.right, edge.y + pitch);
    }
    outline.closePath();
    particles = [];

    for (let index = 0; index < background.length; index++) {
      if (background[index]) continue;
      const offset = index * 4;
      const row = Math.floor(index / columns);
      const column = index % columns;
      const light = (data[offset] * 0.213 + data[offset + 1] * 0.715 + data[offset + 2] * 0.072) / 255;
      const grain = Math.random();
      const intensity = Math.min(1, light ** 1.07 * (0.68 + grain * 0.72));
      const shadow = Math.max(0, 1 - light / 0.36) ** 2;
      const coverage = Math.min(0.92, 0.2 + light * 1.02 + grain * 0.11 + shadow * 0.2);
      const size = Math.min(pitch - 1 / dpr, Math.max(1 / dpr, Math.round(pitch * coverage * dpr) / dpr));
      const inset = (pitch - size) / 2;
      const y = top + row * pitch;
      const fade = Math.max(0, Math.min(1, (1 - row / rows) * 8, (height - y) / (height * 0.1)));
      if (fade === 0) continue;
      const tint = Math.random();
      const black = light < 0.16;
      const red = 18 + intensity * (155 + tint * 82) + shadow * 16;
      const green = 27 + intensity * (176 + tint * 51) + shadow * 30;
      const blue = 44 + intensity * (210 - tint * 10) + shadow * 34;
      particles.push({
        x: Math.round((left + column * pitch + inset) * dpr) / dpr,
        y: Math.round((y + inset) * dpr) / dpr,
        driftX: (Math.random() - 0.5) * Math.min(width * 0.82, portraitWidth * 1.5),
        driftY: (Math.random() - 0.5) * portraitHeight * 0.62,
        delay: Math.random() * 0.52,
        size,
        offsetX: 0,
        offsetY: 0,
        alpha: fade * (black ? 1 : Math.min(1, 0.16 + light * 1.4 + shadow * 0.5)),
        color: black ? '#000000' : `rgb(${Math.round(red)}, ${Math.round(green)}, ${Math.round(blue)})`,
      });
    }
    if (progress !== null) draw(progress);
    onScroll();
  }

  image.onload = resize;
  image.onerror = onError;
  image.src = portraitUrl;

  return {
    get ready() { return particles.length > 0; },
    get outline() { return outline; },
    get rainOcclusion() { return (1 - scrollProgress) ** 1.2; },
    draw,
    resize,
    dispose() {
      disposed = true;
      image.onload = null;
      image.onerror = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      root?.removeEventListener('pointermove', move);
      root?.removeEventListener('pointerleave', reset);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', reset);
      motion.removeEventListener('change', onScroll);
    },
  };
}
