import StarBorder from './StarBorder';
import { useTouchOnly } from '../useTouchOnly';
import { readThemeColor } from '../theme';

export default function ProjectCardFrame({ children }) {
  const touchOnly = useTouchOnly();
  return <StarBorder as="div" className="project-border" color={readThemeColor('effect-highlight')}
    duration={3.5} direction="clockwise" stars={3} trailLength={0.7}
    thickness={2} radius={17} glow={0.35} hover={touchOnly ? 'none' : 'reveal'} sparkle clickPulse
    backgroundColor="var(--color-surface)" borderColor="var(--color-border)" textColor="var(--color-text)">
    {children}
  </StarBorder>;
}
