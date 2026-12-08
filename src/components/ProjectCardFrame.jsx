import StarBorder from './StarBorder';
import { useTouchOnly } from '../useTouchOnly';

export default function ProjectCardFrame({ children }) {
  const touchOnly = useTouchOnly();
  return <StarBorder as="div" className="project-border" color="#ffffff" trailColor="#ffffff"
    duration={3.5} direction="clockwise" stars={3} trailLength={0.7}
    thickness={2} radius={17} glow={0.65} hover={touchOnly ? 'none' : 'reveal'} sparkle clickPulse
    backgroundColor="#131e1b" borderColor="rgba(255,255,255,0.16)">
    {children}
  </StarBorder>;
}
