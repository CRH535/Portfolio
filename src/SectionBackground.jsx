import { useEffect, useState } from 'react';
import ShapeGrid from './components/ShapeGrid';
import { readThemeColor } from './theme';

export function SectionBackground() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  return <div className="post-home__background" aria-hidden="true">
    <div className="post-home__viewport">
      <ShapeGrid key={reduced ? 'static' : 'motion'} direction="none" shape="hexagon"
        lineColor={readThemeColor('border')} hoverColor={readThemeColor('primary')}
        fillOpacity={0.3} cellSize={20} radius={2.6} lineWidth={2.5}
        trail={0.45} fade={0.65} twinkle={0.35} glow={0.4} speed={0.5}
        tiltX={0} tiltY={0} rainbow={false} clickCascade={!reduced}
        intro={!reduced} paused={reduced} scrollWithPage dpr={1.25} />
    </div>
  </div>;
}
