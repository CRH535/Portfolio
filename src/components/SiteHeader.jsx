import { useEffect, useState } from 'react';
import './SiteHeader.css';

const sections = [{ id: 'home', label: 'HOME' }, { id: 'about', label: 'ABOUT' }, { id: 'skills', label: 'SERVICE' }, { id: 'projects', label: 'PROJECTS' }, { id: 'contact', label: 'CONTACT' }];

export default function SiteHeader({ name }) {
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const home = document.getElementById('home');
    const syncIntro = () => setReady(home?.dataset.introState === 'complete');
    const observer = new MutationObserver(syncIntro);
    if (home) observer.observe(home, { attributes: true, attributeFilter: ['data-intro-state'] });
    syncIntro();
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = 'home';
      for (const section of sections) {
        if (document.getElementById(section.id)?.getBoundingClientRect().top <= Math.max(100, innerHeight * 0.28)) current = section.id;
      }
      setActive(current);
      setScrolled(scrollY > 24);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    update();
    return () => {
      observer.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  const navigate = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
    const href = event.currentTarget.getAttribute('href');
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    history.replaceState(null, '', href);
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  return <header className="site-header" data-ready={ready} data-scrolled={scrolled} inert={!ready}>
    <a className="site-header__brand" href="#home" onClick={navigate} aria-label={`${name} — início`} data-cursor-label={name}>{name}</a>
    <nav className="site-header__nav" aria-label="Navegação principal">
      {sections.map(section => <a key={section.id} href={`#${section.id}`} onClick={navigate} className="site-header__link"
        aria-current={active === section.id ? 'page' : undefined} data-cursor-label={section.label}>{section.label}</a>)}
    </nav>
  </header>;
}
