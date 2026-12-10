import './about.css';
import DecryptedText from './components/DecryptedText';
import MagicBento from './components/MagicBento';
import { ToolStrip } from './ToolStrip';
import { Skills } from './Skills';
import InlineRotatingText from './components/InlineRotatingText';
import { readThemeColor } from './theme';

const terminalText = {
  speed: 70,
  hoverRadius: 70,
  scrambleColor: 'var(--color-text-muted)',
  animateOn: 'view',
  loop: true,
  loopDelay: 2700,
  sequential: true,
  revealDirection: 'random',
  characters: '0123456789ABCDEF',
};

// Defina o caminho da sua foto quando ela estiver disponível.
const profilePhoto = null;

const aboutCards = [
  {
    id: 'profile',
    rowSpan: 2,
    content: <div className="about__portrait">
      {profilePhoto ? <img src={profilePhoto} alt="Retrato de Chris Heverton" className="about__photo" /> :
        <div className="about__photo-placeholder" role="img" aria-label="Espaço reservado para a foto de Chris">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
            <circle cx="24" cy="17" r="8" /><path d="M9 42v-5a15 15 0 0 1 30 0v5" />
          </svg>
          <span>Sua foto aqui</span>
        </div>}
      <div className="about__identity">
      <p className="about__name cursor-target" data-cursor-label="Chris Heverton"><DecryptedText text="Chris Heverton" {...terminalText} /></p>
      <p className="about__role cursor-target" data-cursor-label="React and Ai developer"><DecryptedText text="React and Ai developer" {...terminalText} /></p>
      </div>
    </div>,
  },
  {
    id: 'story',
    rowSpan: 2,
    content: <article className="about__story" aria-labelledby="about-story-title">
      <h3 id="about-story-title" className="cursor-target" data-cursor-label="Sobre mim"><span data-cursor-bounds>Sobre mim</span></h3>
      <p>Sou formado em <InlineRotatingText texts={['Agropecuária', 'Tecnologia da Informação']} accessibleText="Agropecuária e Tecnologia da Informação" label="Formação" />, com estudos voltados à inteligência artificial e ao desenvolvimento web.</p>
      <p>Há alguns anos desenvolvo o BoviTrack, um sistema de gestão pecuária já utilizável e em evolução. Meu objetivo é unir tecnologia e conhecimento do campo para criar soluções que facilitem o manejo e a produção animal.</p>
      </article>,
  },
];

export function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <header className="about__header">
        <h2 id="about-title" className="section-label cursor-target" data-cursor-label="Sobre"><span data-cursor-bounds>SOBRE</span></h2>
      </header>
      <MagicBento className="about__bento" items={aboutCards} columns={2}
        rowHeight={205} gap={12} radius={20} glowColor={readThemeColor('effect')}
        spotlightRadius={280} particleCount={120} textAutoHide
        enableBorderGlow enableSpotlight enableStars enableTilt
        enableMagnetism={false} clickEffect intro />
      <ToolStrip />
      <Skills />
    </section>
  );
}
