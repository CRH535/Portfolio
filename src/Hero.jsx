import { useEffect, useRef, useState } from 'react';
import MobileScrollCue from './components/MobileScrollCue';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { createHeroAnimation } from './heroAnimation';
import HeroContactLinks from './components/HeroContactLinks';
import { readThemeColor } from './theme';
import { useTouchOnly } from './useTouchOnly';

gsap.registerPlugin(useGSAP);

// Edite os textos da abertura e da seção aqui.
export const heroContent = {
  name: 'Chris Heverton',
  title: 'PORTFOLIO',
  taglineLead: 'React and AI',
  taglineRole: 'Developer',
};

export function Hero() {
  const root = useRef(null);
  const [introComplete, setIntroComplete] = useState(false);
  const [TechText, setTechText] = useState(null);
  const touchOnly = useTouchOnly();
  const enhanceText = introComplete && !touchOnly && TechText;
  const textColor = readThemeColor('text');
  const mutedColor = readThemeColor('text-muted');
  const accentColor = readThemeColor('effect-highlight');
  const titleColors = [textColor, mutedColor, readThemeColor('title-shade')];

  useGSAP(() => {
    const animation = createHeroAnimation(root.current, heroContent, () => setIntroComplete(true));
    return () => animation.dispose();
  }, { scope: root });

  useEffect(() => {
    if (!introComplete || touchOnly || TechText) return;
    let cancelled = false;
    import('./components/TechText').then(({ default: Animation }) => {
      if (!cancelled) setTechText(() => Animation);
    }).catch(() => {
      // The HTML text is already in place.
    });
    return () => { cancelled = true; };
  }, [introComplete, touchOnly, TechText]);

  return (
    <section id="home" ref={root} className="hero" aria-labelledby="hero-title">
      <canvas className="hero__portrait" role="img" aria-label="Retrato de Chris Heverton em partículas" />
      <canvas className="hero__ink" aria-hidden="true" hidden />
      <div className="hero-intro__text" aria-hidden="true" hidden>
        <strong />{' '}<em />
      </div>

      <div className="hero__content">
        <h1 id="hero-title" className="hero__title" data-pixel-text data-metallic-text aria-label={heroContent.title}>
          <span className="hero__title-wordmark cursor-target" data-cursor-label={heroContent.title}>
            <span className="hero__title-label">{heroContent.title}</span>
            {enhanceText && <TechText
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
            />}
          </span>
        </h1>
        <div className="hero__meta">
        <p className="hero__tagline cursor-target" data-cursor-label={`${heroContent.taglineLead} ${heroContent.taglineRole}`}>
          <strong className="hero__tagline-word">
            <span className="hero__tagline-label">{heroContent.taglineLead}</span>
            {enhanceText && <TechText text={heroContent.taglineLead} fontWeight={700} letterSpacing={0}
              color={textColor} accentColor={accentColor} matchText ariaHidden
              intro="none" sweep={false} draggable={false} clickKick={false} labels={false} specks={8} />}
          </strong>{' '}
          <em className="hero__tagline-word">
            <span className="hero__tagline-label">{heroContent.taglineRole}</span>
            {enhanceText && <TechText text={heroContent.taglineRole} fontWeight={300} fontStyle="italic" letterSpacing={0}
              color={mutedColor} accentColor={accentColor} matchText ariaHidden
              intro="none" sweep={false} draggable={false} clickKick={false} labels={false} specks={8} />}
          </em>
        </p>
        <HeroContactLinks />
        </div>
      </div>

      <MobileScrollCue />
    </section>
  );
}
