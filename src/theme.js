// Keep tokens used by Canvas and WebGL as six-digit hex values in theme.css.
export function readThemeColor(name, element = document.documentElement) {
  return getComputedStyle(element).getPropertyValue(`--color-${name}`).trim();
}

export function hexColorChannels(hex) {
  return [1, 3, 5].map(start => Number.parseInt(hex.slice(start, start + 2), 16));
}
