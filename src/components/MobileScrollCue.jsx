import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './MobileScrollCue.css';

export default function MobileScrollCue() {
  const root = useRef(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(max-width: 600px) and (prefers-reduced-motion: no-preference)', () => {
      const light = root.current.querySelector('.target-cursor__scroll-light');
      const animation = gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true })
        .set(light, { y: 0, opacity: 1 })
        .to(light, { y: 20, duration: 1.1, ease: 'power1.inOut' })
        .to(light, { opacity: 0, duration: .12 });
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !document.hidden) animation.resume();
        else animation.pause();
      });
      const sync = () => {
        if (document.hidden) animation.pause();
        else if (root.current.getBoundingClientRect().bottom > 0) animation.resume();
      };
      observer.observe(root.current);
      document.addEventListener('visibilitychange', sync);
      return () => {
        animation.kill();
        observer.disconnect();
        document.removeEventListener('visibilitychange', sync);
      };
    });
    return () => media.revert();
  }, []);

  return <a ref={root} className="mobile-scroll-cue" href="#solutions" aria-label="Descer para Soluções">
    <span className="target-cursor__scroll-track" aria-hidden="true">
      <span className="target-cursor__scroll-light" />
    </span>
    <span className="target-cursor__scroll-text" aria-hidden="true">SCROLL</span>
  </a>;
}
