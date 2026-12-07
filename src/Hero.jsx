import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { createHeroAnimation } from './heroAnimation';
import TechText from './components/TechText';
import ScrollCue from './components/ScrollCue';

gsap.registerPlugin(useGSAP);

// Edite os textos aqui. Os destinos dos pixels são medidos a partir deste HTML.
export const heroContent = {
  name: 'Chris',
  title: 'PORTFOLIO',
  taglineLead: 'React and Ai',
  taglineRole: 'developer',
};

export function Hero() {
  const root = useRef(null);

  useGSAP(() => {
    const animation = createHeroAnimation(root.current);
    return () => animation.dispose();
  }, { scope: root });

  return (
    <section id="home" ref={root} className="hero" aria-labelledby="hero-title">
      <canvas className="hero__rain" aria-hidden="true" />
      <canvas className="hero__pixels" aria-hidden="true" />

      <p className="hero__name cursor-target" data-pixel-text data-cursor-label={heroContent.name}>{heroContent.name}</p>
      <nav className="hero__nav" aria-label="Navegação principal">
        <a className="hero__nav-link cursor-target" href="#home" aria-current="page" data-cursor-label="HOME">HOME</a>
      </nav>
      <div className="hero__content">
        <h1 id="hero-title" className="hero__title" data-pixel-text data-metallic-text aria-label={heroContent.title}>
          <span className="hero__title-wordmark cursor-target" data-cursor-label={heroContent.title}>
            <span className="hero__title-label">{heroContent.title}</span>
            <TechText
              text={heroContent.title}
              fontWeight={900}
              letterSpacing={-0.055}
              color="#f1f3f6"
              accentColor="#73e5d5"
              gradientColors={['#f1f3f6', '#c8cdd4', '#626d7d']}
              matchText
              ariaHidden
              intro="none"
              sweep={false}
              draggable={false}
              clickKick={false}
              labels={false}
              specks={8}
            />
          </span>
        </h1>
        <p className="hero__tagline cursor-target" data-cursor-label={`${heroContent.taglineLead} ${heroContent.taglineRole}`}>
          <strong className="hero__tagline-word">
            <span className="hero__tagline-label">{heroContent.taglineLead}</span>
            <TechText text={heroContent.taglineLead} fontWeight={700} letterSpacing={0}
              color="#f1f3f6" accentColor="#73e5d5" matchText ariaHidden
              intro="none" sweep={false} draggable={false} clickKick={false} labels={false} specks={8} />
          </strong>{' '}
          <em className="hero__tagline-word">
            <span className="hero__tagline-label">{heroContent.taglineRole}</span>
            <TechText text={heroContent.taglineRole} fontWeight={300} fontStyle="italic" letterSpacing={0}
              color="#c8cdd4" accentColor="#73e5d5" matchText ariaHidden
              intro="none" sweep={false} draggable={false} clickKick={false} labels={false} specks={8} />
          </em>
        </p>
      </div>

      <ScrollCue />
    </section>
  );
}
