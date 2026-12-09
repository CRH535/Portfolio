import { useRef } from 'react';
import CircularText from './CircularText';
import './ScrollCue.css';

export default function ScrollCue() {
  const press = useRef(null);
  return (
    <a className="scroll-cue cursor-target" href="#solutions" aria-label="Desça para ver as soluções"
      data-cursor-label="DESÇA"
      onPointerDownCapture={event => { press.current = { x: event.clientX, y: event.clientY }; }}
      onClick={event => {
        if (event.detail && press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 8) {
          event.preventDefault();
          return;
        }
        event.preventDefault();
        document.getElementById('solutions')?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
      }}>
      <div aria-hidden="true">
        <CircularText text="DESÇA*" fontWeight={700} size={140} fontSize={25}
          tilt={25} spinDuration={5} ring startAngle={-20} repeat={3}
          hoverTilt={22} color="currentColor" ringColor="currentColor"
          onHover="speedUp" direction="clockwise" draggable fill>
          <svg width="31" height="31" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.6l2.83 5.95 6.53.8-4.8 4.5 1.24 6.47L12 17.13l-5.8 3.19 1.24-6.47-4.8-4.5 6.53-.8z" />
          </svg>
        </CircularText>
      </div>
    </a>
  );
}
