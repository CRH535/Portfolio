import './about.css';
import MagicBento from './components/MagicBento';
import { ToolStrip } from './ToolStrip';
import { Skills } from './Skills';
import InlineRotatingText from './components/InlineRotatingText';
import MetaBalls from './components/MetaBalls';
import { readThemeColor } from './theme';

const getAboutCards = () => [
  {
    id: 'story',
    content: <article className="about__story" aria-labelledby="about-story-title">
      <div>
        <h3 id="about-story-title" className="cursor-target" data-cursor-label="Sobre mim"><span data-cursor-bounds>Sobre mim</span></h3>
        <p>Sou formado em <InlineRotatingText texts={['Agropecuária', 'Tecnologia da Informação']} accessibleText="Agropecuária e Tecnologia da Informação" label="Formação" />, com estudos voltados à inteligência artificial e ao desenvolvimento web.</p>
        <p>Meu principal projeto é o BoviTrack, um sistema de gestão pecuária que criei para facilitar o manejo animal. Comecei o projeto quando ainda estava ganhando experiência em desenvolvimento web. Hoje, o BoviTrack já permite organizar lotes e acompanhar pesagens e vacinas, e sigo aprimorando o sistema.</p>
      </div>
      <div className="about__metaballs" aria-hidden="true">
        <MetaBalls
          color={readThemeColor('effect-highlight')}
          cursorBallColor={readThemeColor('primary')}
          ballCount={10}
          cursorBallSize={2.7}
          animationSize={26}
          dpr={1.25}
          enableTransparency
        />
      </div>
    </article>,
  },
];

export function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <header className="about__header">
        <h2 id="about-title" className="section-label cursor-target" data-cursor-label="Sobre"><span data-cursor-bounds>SOBRE</span></h2>
      </header>
      <MagicBento className="about__bento" items={getAboutCards()} columns={1}
        rowHeight={205} gap={12} radius={20} glowColor={readThemeColor('effect')}
        spotlightRadius={280} particleCount={120} textAutoHide
        enableBorderGlow enableSpotlight enableStars enableTilt
        enableMagnetism={false} clickEffect intro />
      <ToolStrip />
      <Skills />
    </section>
  );
}
