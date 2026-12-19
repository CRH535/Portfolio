import { useEffect, useRef, useState } from 'react';
import './InlineRotatingText.css';

export default function InlineRotatingText({ texts, accessibleText, label }) {
  const root = useRef(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const [RotatingText, setRotatingText] = useState(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(root.current);
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReduced(query.matches);
    const syncTab = () => setTabVisible(!document.hidden);
    query.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncTab);
    return () => {
      observer.disconnect();
      query.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncTab);
    };
  }, []);

  useEffect(() => {
    if (!visible || reduced || RotatingText) return;
    let cancelled = false;
    import('./RotatingText').then(({ default: Animation }) => {
      if (!cancelled) setRotatingText(() => Animation);
    }).catch(() => {
      // Keep the readable static label if the animation could not be loaded.
    });
    return () => { cancelled = true; };
  }, [visible, reduced, RotatingText]);

  return <span ref={root} className={`inline-rotate cursor-target${reduced ? ' inline-rotate--static' : ''}`} data-cursor-label={label}>
    {reduced ? accessibleText : <>
      <span className="inline-rotate__accessible">{accessibleText}</span>
      <span className="inline-rotate__visual" aria-hidden="true">
        {RotatingText ? <RotatingText texts={texts} effect="drop" splitBy="words" staggerDuration={0.04}
          staggerFrom="first" rotationInterval={1600} auto={visible && tabVisible}
          highlight highlightColor="var(--color-primary-tint)"
          mainClassName="inline-rotate__text" /> : <span className="inline-rotate__text">{texts[0]}</span>}
      </span>
    </>}
  </span>;
}
