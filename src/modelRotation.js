import { Euler, Quaternion, Vector3 } from 'three';

const screenX = new Vector3(1, 0, 0);
const screenY = new Vector3(0, 1, 0);
const delta = new Quaternion();

export function initialModelRotation(pitch, yaw) {
  return new Quaternion().setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'));
}

// Premultiply in screen/world axes so dragging stays consistent at every angle.
export function rotateModel(orientation, horizontal, vertical = 0) {
  if (horizontal) orientation.premultiply(delta.setFromAxisAngle(screenY, horizontal));
  if (vertical) orientation.premultiply(delta.setFromAxisAngle(screenX, vertical));
  return orientation.normalize();
}
