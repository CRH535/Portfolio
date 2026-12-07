import test from 'node:test';
import assert from 'node:assert/strict';
import { Quaternion, Vector3 } from 'three';
import { initialModelRotation, rotateModel } from '../src/modelRotation.js';

const equivalent = (a, b) => assert.ok(a.angleTo(b) < 1e-7);

test('vertical dragging uses the same screen axis from front, back and sideways', () => {
  const expected = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.4);
  for (const yaw of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const before = initialModelRotation(0, yaw);
    const after = rotateModel(before.clone(), 0, 0.4);
    equivalent(after.multiply(before.clone().invert()), expected);
  }
});

test('vertical rotation continues across poles and multiple complete turns', () => {
  const orientation = initialModelRotation(0, 0);
  for (let i = 0; i < 720; i++) rotateModel(orientation, 0, Math.PI / 180);
  equivalent(orientation, new Quaternion());
  rotateModel(orientation, 0, 2);
  equivalent(orientation, new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 2));
});

test('mixed dragging remains reversible and normalized after many rotations', () => {
  const before = initialModelRotation(0.25, -0.8);
  const after = before.clone();
  for (let i = 0; i < 300; i++) rotateModel(after, 0.03, 0.02);
  for (let i = 0; i < 300; i++) { rotateModel(after, 0, -0.02); rotateModel(after, -0.03, 0); }
  equivalent(after, before);
  assert.ok(Math.abs(after.length() - 1) < 1e-12);
});
