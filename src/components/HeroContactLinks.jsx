import Magnet from './Magnet';

const spring = { stiffness: 380, damping: 40 };

export default function HeroContactLinks() {
  const navigate = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
    const contact = document.getElementById('contact');
    if (!contact) return;
    event.preventDefault();
    history.replaceState(null, '', '#contact');
    contact.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  return <div className="hero__actions" aria-label="Contato">
    <Magnet padding={150} magnetStrength={10} spring={spring} scale={1.1} tilt={5}>
      <a className="hero__contact-arrow" href="#contact" onClick={navigate} aria-label="Ir para contato" data-cursor-label="CONTATO">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M17 7 7 17M7 7v10h10" /></svg>
      </a>
    </Magnet>
    <Magnet padding={150} magnetStrength={10} spring={spring} scale={1.1} tilt={5}>
      <a className="hero__contact-link" href="#contact" onClick={navigate}>Contact</a>
    </Magnet>
  </div>;
}
