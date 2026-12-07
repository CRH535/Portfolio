import test from 'node:test';
import assert from 'node:assert/strict';
import { createRainStream, advanceRainStream } from '../src/rainStream.js';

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

