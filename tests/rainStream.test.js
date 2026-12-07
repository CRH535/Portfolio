import test from 'node:test';
import assert from 'node:assert/strict';
import { createRainStream, createRainStreams, advanceRainStream, RAIN_ROW_HEIGHT } from '../src/rainStream.js';

const makeStream = options => createRainStream({ x: 8, y: 170, speed: 17, headInterval: 100, alpha: 0.5, ...options });

test('green glyphs keep their symbols and positions while the white head moves', () => {
  const stream = makeStream();
  const trail = structuredClone(stream.trail);
  advanceRainStream(stream, 0.5, 1000);
  assert.equal(stream.y, 178.5);
  assert.deepEqual(stream.trail, trail);
});

test('white head writes its glyph and removes the oldest after ten green glyphs', () => {
  const stream = makeStream();
  const before = structuredClone(stream.trail);
  const written = stream.headGlyph;
  advanceRainStream(stream, 1, 1000);
  assert.equal(stream.trail.length, 10);
  assert.deepEqual(stream.trail.slice(0, 9), before.slice(1));
  assert.deepEqual(stream.trail[9], { y: 170, glyph: written });
  for (let i = 0; i < 20; i++) advanceRainStream(stream, 1, 1000);
  assert.equal(stream.trail.length, 10);
  assert.ok(stream.trail.every(glyph => glyph.y > 170));
});

test('only the white head changes glyph; zero delta preserves a static frame', () => {
  const stream = makeStream({ headInterval: 0.1, speed: 1 });
  const trail = structuredClone(stream.trail);
  const previous = stream.headGlyph;
  advanceRainStream(stream, 0.11, 1000);
  assert.notEqual(stream.headGlyph, previous);
  assert.deepEqual(stream.trail, trail);
  const staticFrame = structuredClone(stream);
  advanceRainStream(stream, 0, 1000);
  assert.deepEqual(stream, staticFrame);
});

test('stream wraps only after the last written glyph leaves the viewport', () => {
  const stream = makeStream({ y: 255 });
  advanceRainStream(stream, 0.5, 100);
  assert.ok(stream.y > 0);
  advanceRainStream(stream, 0.5, 100);
  assert.equal(stream.y, -17);
  assert.deepEqual(stream.trail, []);
});

test('a stream initialized above the viewport enters through the top', () => {
  const stream = createRainStream({ x: 8, y: -34, speed: 17, headInterval: 100 });
  assert.ok(stream.y < 0 && stream.trail.every(glyph => glyph.y < 0));
  advanceRainStream(stream, 1, 900);
  assert.equal(stream.y, -17);
  assert.ok(stream.trail.every(glyph => glyph.y < 0));
  advanceRainStream(stream, 1, 900);
  assert.equal(stream.y, 0);
  advanceRainStream(stream, 1, 900);
  assert.equal(stream.y, 17);
  assert.equal(stream.trail.at(-1).y, 0);
});

test('rain enters through the top without a full-width gap between the first passes', ({ mock }) => {
  let seed = 1;
  mock.method(Math, 'random', () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  });

  for (const [columns, height] of [[108, 900], [23, 844]]) {
    seed = 1;
    const streams = createRainStreams(columns, 14, height).filter(stream => stream.alpha > 0);
    assert.ok(streams.every(stream => stream.y < 0));

    for (let step = 1; step <= 500; step++) {
      for (const stream of streams) advanceRainStream(stream, 0.1, height);
      // Sample after the leading rain has had time to reach the bottom.
      if (step < 190 || step % 5 !== 0) continue;
      const rows = new Set();
      for (const stream of streams) {
        for (const glyph of stream.trail) rows.add(glyph.y / RAIN_ROW_HEIGHT);
        rows.add(Math.floor(stream.y / RAIN_ROW_HEIGHT));
      }
      let emptyRows = 0;
      for (let row = 0; row * RAIN_ROW_HEIGHT < height; row++) {
        emptyRows = rows.has(row) ? 0 : emptyRows + 1;
        assert.ok(emptyRows * RAIN_ROW_HEIGHT < 120, `Blank rain band at ${step / 10}s with ${columns} columns`);
      }
    }
  }
});

