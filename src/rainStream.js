const GLYPHS = '01<>/{}[]:=+ABCDEF';
export const RAIN_ROW_HEIGHT = 17;
export const RAIN_TRAIL_LENGTH = 10;

function nextGlyph(previous = '') {
  const index = GLYPHS.indexOf(previous);
  return GLYPHS[(Math.max(0, index) + 1 + Math.floor(Math.random() * (GLYPHS.length - 1))) % GLYPHS.length];
}

export function createRainStream(options) {
  const y = Math.floor(options.y / RAIN_ROW_HEIGHT) * RAIN_ROW_HEIGHT;
  return {
    ...options, y,
    headGlyph: nextGlyph(),
    headElapsed: 0,
    nextWriteY: y + RAIN_ROW_HEIGHT,
    trail: Array.from({ length: RAIN_TRAIL_LENGTH }, (_, i) => ({
      y: y - (RAIN_TRAIL_LENGTH - i) * RAIN_ROW_HEIGHT,
      glyph: nextGlyph(),
    })),
  };
}

export function advanceRainStream(stream, delta, height) {
  if (delta <= 0) return;
  stream.y += stream.speed * delta;
  // Write only after moving to the next row. Stored glyphs never move or mutate.
  while (stream.y >= stream.nextWriteY) {
    stream.trail.push({ y: stream.nextWriteY - RAIN_ROW_HEIGHT, glyph: stream.headGlyph });
    if (stream.trail.length > RAIN_TRAIL_LENGTH) stream.trail.shift();
    stream.nextWriteY += RAIN_ROW_HEIGHT;
  }
  stream.headElapsed += delta;
  if (stream.headElapsed >= stream.headInterval) {
    stream.headElapsed %= stream.headInterval;
    stream.headGlyph = nextGlyph(stream.headGlyph);
  }
  // Wrap only once all ten written glyphs have left the viewport.
  if (stream.y - RAIN_TRAIL_LENGTH * RAIN_ROW_HEIGHT > height) {
    stream.y = -RAIN_ROW_HEIGHT;
    stream.nextWriteY = 0;
    stream.trail = [];
  }
}

