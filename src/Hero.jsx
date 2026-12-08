import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { createHeroAnimation } from './heroAnimation';
import TechText from './components/TechText';
import ScrollCue from './components/ScrollCue';
import HeroContactLinks from './components/HeroContactLinks';
import { readThemeColor } from './theme';

gsap.registerPlugin(useGSAP);

// Edite os textos da abertura e da seção aqui.
export const heroContent = {
  name: 'Chris',
  title: 'PORTFOLIO',
  taglineLead: 'React and Ai',
  taglineRole: 'developer',
};

export function Hero() {
  const root = useRef(null);
  const textColor = readThemeColor('text');
  const mutedColor = readThemeColor('text-muted');
  const accentColor = readThemeColor('primary');
  const titleColors = [textColor, mutedColor, readThemeColor('title-shade')];

  useGSAP(() => {
    const animation = createHeroAnimation(root.current);
    return () => animation.dispose();
  }, { scope: root });

  return (
    <section id="home" ref={root} className="hero" aria-labelledby="hero-title">
      <canvas className="hero__rain" aria-hidden="true" />
      <canvas className="hero__portrait" role="img" aria-label="Retrato de Chris Heverton em partículas" />
      <div className="hero-intro" aria-hidden="true">
        <div className="hero-intro__word hero-intro__name">
          {[...heroContent.name].map((letter, i) => <span key={i}>{letter}</span>)}
        </div>
        <div className="hero-intro__rod" />
      </div>

      <div className="hero__content">
        <h1 id="hero-title" className="hero__title" data-pixel-text data-metallic-text aria-label={heroContent.title}>
          <span className="hero__title-wordmark cursor-target" data-cursor-label={heroContent.title}>
            <span className="hero__title-label">{heroContent.title}</span>
            <TechText
              text={heroContent.title}
              fontWeight={900}
              letterSpacing={-0.055}
              color={textColor}
              accentColor={accentColor}
              gradientColors={titleColors}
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
        <div className="hero__meta">
        <p className="hero__tagline cursor-target" data-cursor-label={`${heroContent.taglineLead} ${heroContent.taglineRole}`}>
          <strong className="hero__tagline-word">
            <span className="hero__tagline-label">{heroContent.taglineLead}</span>
            <TechText text={heroContent.taglineLead} fontWeight={700} letterSpacing={0}
              color={textColor} accentColor={accentColor} matchText ariaHidden
              intro="none" sweep={false} draggable={false} clickKick={false} labels={false} specks={8} />
          </strong>{' '}
          <em className="hero__tagline-word">
            <span className="hero__tagline-label">{heroContent.taglineRole}</span>
            <TechText text={heroContent.taglineRole} fontWeight={300} fontStyle="italic" letterSpacing={0}
              color={mutedColor} accentColor={accentColor} matchText ariaHidden
              intro="none" sweep={false} draggable={false} clickKick={false} labels={false} specks={8} />
          </em>
        </p>
        <HeroContactLinks />
        </div>
      </div>

      <ScrollCue />
    </section>
  );
}
