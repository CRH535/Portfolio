import portraitUrl from './assets/chris-portrait.webp';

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

export function createHeroPortrait(canvas) {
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
  }

  function resize() {
    if (!image.naturalWidth) return;
    ({ width, height } = canvas.getBoundingClientRect());
    if (!width || !height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
    const top = mobile ? mobileBottom - portraitHeight : Math.max(height * 0.14, height * 0.92 - portraitHeight);
    const pitch = mobile ? 2.5 : Math.max(3.3, portraitHeight / 215);
    const columns = Math.ceil(portraitWidth / pitch);
    const rows = Math.ceil(portraitHeight / pitch);
    sampler.width = columns;
    sampler.height = rows;
    sampleContext.drawImage(image, image.naturalWidth * 0.17, 0, cropWidth, cropHeight, 0, 0, columns, rows);
    const { data } = sampleContext.getImageData(0, 0, columns, rows);
    const background = findBackground(data, columns, rows);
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
      const size = Math.max(1, Math.round(pitch * coverage * dpr)) / dpr;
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
        alpha: fade * (black ? 1 : Math.min(1, 0.16 + light * 1.4 + shadow * 0.5)),
        color: black ? '#000000' : `rgb(${Math.round(red)}, ${Math.round(green)}, ${Math.round(blue)})`,
      });
    }
    if (progress !== null) draw(progress);
  }

  image.onload = resize;
  image.src = portraitUrl;

  return {
    get ready() { return particles.length > 0; },
    draw,
    resize,
    dispose() { image.onload = null; },
  };
}
