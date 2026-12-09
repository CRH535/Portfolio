import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { createHeroAnimation } from './heroAnimation';
import TechText from './components/TechText';
import ScrollCue from './components/ScrollCue';
import HeroContactLinks from './components/HeroContactLinks';
import { readThemeColor } from './theme';

gsap.registerPlugin(useGSAP);

export function Hero() {
  const root = useRef(null);
  const titleColors = ['text', 'text-muted', 'title-shade'].map(name => readThemeColor(name));

  useGSAP(() => {
    const animation = createHeroAnimation(root.current);
    return () => animation.dispose();
  }, { scope: root });

  return (
    <section id="home" ref={root} className="hero" aria-labelledby="hero-title">
      <canvas className="hero__rain" aria-hidden="true" />
      <div className="hero__inner">
        <div className="hero__content">
          <h1 id="hero-title">Crio sistemas web sob medida <em>para lojas e pequenos negócios</em></h1>
          <p className="hero__lead">Organize pedidos, apresente seu catálogo e acompanhe a rotina da sua loja em um sistema fácil de usar.</p>
          <HeroContactLinks />
        </div>

        <div className="hero__visual">
          <canvas className="hero__portrait" role="img" aria-label="Retrato de Chris Heverton em partículas" />
          <div className="hero-intro" aria-hidden="true">
            <div className="hero-intro__name">
              {[...'Chris'].map(letter => <span key={letter}>{letter}</span>)}
            </div>
            <div className="hero-intro__rod" />
          </div>
          <div className="hero__wordmark cursor-target" aria-hidden="true" data-cursor-label="Portfólio">
            <span className="hero__wordmark-label">PORTFÓLIO</span>
            <TechText text="PORTFÓLIO" fontWeight={900} letterSpacing={-0.04}
              color={titleColors[0]} accentColor={readThemeColor('primary')} gradientColors={titleColors}
              matchText ariaHidden intro="none" sweep={false} draggable={false}
              clickKick={false} labels={false} specks={8} />
          </div>
        </div>
      </div>
      <ScrollCue />
    </section>
  );
}
