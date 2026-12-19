import { useEffect, useRef, useState } from 'react';
import { sections, siteName } from '../siteContent';
import './SiteHeader.css';

const navSections = sections.flatMap(section => (
  section.id === 'projects' ? [section, { id: 'process', label: 'Contratação' }] : [section]
));

export default function SiteHeader() {
  const header = useRef(null);
  const toggle = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const outside = event => {
      if (!header.current.contains(event.target)) setMenuOpen(false);
    };
    const escape = event => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggle.current.focus();
      }
    };
    const desktop = matchMedia('(min-width: 651px)');
    const resize = () => { if (desktop.matches) setMenuOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    desktop.addEventListener('change', resize);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      desktop.removeEventListener('change', resize);
    };
  }, [menuOpen]);
  useEffect(() => {
    const initialSection = navSections.find(({ id }) => id !== 'home' && location.hash === `#${id}`);
    const navigation = performance.getEntriesByType('navigation')[0];
    if (initialSection && navigation?.type === 'navigate') {
      // On a cold load the section may mount after the browser resolved the hash.
      document.getElementById(initialSection.id)?.scrollIntoView({ behavior: 'instant' });
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      let current = 'home';
      const headerHeight = document.querySelector('.site-header').offsetHeight;
      for (const section of navSections) {
        if (document.getElementById(section.id)?.getBoundingClientRect().top <= Math.max(headerHeight + 20, innerHeight * 0.24)) current = section.id;
      }
      setActive(current);
      setScrolled(scrollY > 24);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  return <header ref={header} className="site-header" data-scrolled={scrolled} data-menu-open={menuOpen}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
    }}>
    <a className="site-header__skip" href="#conteudo">Pular para o conteúdo</a>
    <a className="site-header__brand" href="#home" aria-label={`${siteName}, início`} onClick={() => setMenuOpen(false)}>{siteName}</a>
    <button ref={toggle} type="button" className="site-header__toggle" aria-expanded={menuOpen}
      aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
      aria-controls="site-navigation" onClick={() => setMenuOpen(open => !open)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d={menuOpen ? 'M6 6l12 12M18 6 6 18' : 'M4 6h16M4 12h16M4 18h16'} />
      </svg>
    </button>
    <nav id="site-navigation" className="site-header__nav" aria-label="Navegação principal">
      {navSections.map(section => <a key={section.id} href={`#${section.id}`} className="site-header__link"
        onClick={() => {
          setMenuOpen(false);
          if (matchMedia('(max-width: 650px)').matches) toggle.current.focus({ preventScroll: true });
        }} aria-current={active === section.id ? 'location' : undefined}>{section.label}</a>)}
    </nav>
  </header>;
}
