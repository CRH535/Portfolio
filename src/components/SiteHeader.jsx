import { useEffect, useState } from 'react';
import { sections, siteName } from '../siteContent';
import './SiteHeader.css';

const navSections = sections.flatMap(section => (
  section.id === 'projects' ? [section, { id: 'process', label: 'Contratação' }] : [section]
));

export default function SiteHeader() {
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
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
  return <header className="site-header" data-scrolled={scrolled}>
    <a className="site-header__skip" href="#conteudo">Pular para o conteúdo</a>
    <a className="site-header__brand" href="#home" aria-label={`${siteName}, início`}>{siteName}</a>
    <nav className="site-header__nav" aria-label="Navegação principal">
      {navSections.map(section => <a key={section.id} href={`#${section.id}`} className="site-header__link"
        aria-current={active === section.id ? 'location' : undefined}>{section.label}</a>)}
    </nav>
  </header>;
}
