import TargetCursor from './components/TargetCursor';

export function SiteCursor() {
  return <TargetCursor targetSelector=".cursor-target, a, button, .tool-chip"
    cursorColor="var(--color-primary)" cursorColorOnTarget="var(--color-text)"
    spinDuration={1.8} hoverDuration={0.4} size={24} padding={2}
    thickness={4.5} dotSize={2} cornerSize={7} blendMode="difference"
    matchRadius parallaxOn={false} showLabel clickEffect hideDefaultCursor />;
}
