import { useLayoutEffect, useRef, useState } from 'react';
import MagicBento from './components/MagicBento';
import { ProjectLogo } from './ProjectLogo';
import InlineRotatingText from './components/InlineRotatingText';
import ProjectCardFrame from './components/ProjectCardFrame';
import ProjectActions from './components/ProjectActions';
import { readThemeColor } from './theme';
import './projects.css';

const asset = import.meta.env.BASE_URL;
const bovitrackScreens = [
  { file: 'painel', title: 'Painel do rebanho', alt: 'Painel do BoviTrack com totais do rebanho, tarefas de vacinação e resumo financeiro' },
  { file: 'animais', title: 'Gestão de animais', alt: 'Lista de animais com busca e filtros de propriedade, lote e sexo' },
  { file: 'lotes', title: 'Organização por lotes', alt: 'Cartões de lotes com nome, propriedade e quantidade de animais' },
];

function BoviTrackScreens() {
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const trigger = useRef(null);

  useLayoutEffect(() => {
    if (selected && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  function closePreview() {
    setSelected(null);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div className="project-gallery">
      <div className="project-gallery__heading">
        <h4>BoviTrack por dentro</h4>
        <p>Telas do sistema com dados fictícios. Selecione uma imagem para ampliar.</p>
      </div>
      <div className="project-gallery__list">
        {bovitrackScreens.map(screen => {
          const { file, title, alt } = screen;
          const src = `${asset}projects/bovitrack-${file}.webp`;
          return (
            <button type="button" className="project-gallery__image" key={file} aria-haspopup="dialog"
              aria-label={`Ampliar ${title.toLowerCase()}`}
              onClick={event => {
                trigger.current = event.currentTarget;
                setSelected({ ...screen, src });
              }}>
              <img src={src} width="1366" height="820" loading="lazy" alt={alt} />
              <span>{title} <span aria-hidden="true">+</span></span>
            </button>
          );
        })}
      </div>
      <dialog className="project-gallery__dialog" ref={dialog} aria-labelledby="project-gallery-title"
        onClose={closePreview} onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}>
        <div className="project-gallery__dialog-header">
          <h4 id="project-gallery-title">{selected?.title}</h4>
          <button type="button" className="project-gallery__close" onClick={() => dialog.current.close()}>Fechar</button>
        </div>
        {selected && <img className="project-gallery__full-image" src={selected.src} alt={selected.alt} />}
      </dialog>
    </div>
  );
}

const projects = [{
  id: 'bovitrack',
  content: <article className="project-card project-card--featured" aria-labelledby="bovitrack-title">
    <div className="project-card__description">
      <p className="project-card__eyebrow">Projeto em destaque</p>
      <h3 id="bovitrack-title" className="cursor-target" data-cursor-label="BoviTrack"><span data-cursor-bounds>BoviTrack <span>· Gestão pecuária</span></span></h3>
      <p>BoviTrack é uma plataforma full stack para centralizar a gestão pecuária em um único ambiente. O sistema permite cadastrar animais e propriedades, organizar lotes e acompanhar pesagens, vacinas e resultados financeiros.</p>
      <ProjectActions name="BoviTrack" githubUrl="https://github.com/CRH535/BoviTrack__Sistema-full-stack-para-gestao-pecuaria" siteUrl="https://bovitrack-xi.vercel.app/" />
    </div>
    <ProjectLogo url={`${asset}models/bovitrack-logo.glb`} poster={`${asset}projects/bovitrack-logo.webp`} name="BoviTrack" />
    <BoviTrackScreens />
    <p className="project-card__tech">Tecnologias <InlineRotatingText texts={['React', 'Node.js', 'Express', 'PostgreSQL', 'Supabase']} accessibleText="React, Node.js, Express, PostgreSQL e Supabase" label="Tecnologias do BoviTrack" /></p>
  </article>,
}, {
  id: 'lg-vagas',
  content: <article className="project-card" aria-labelledby="lg-vagas-title">
    <ProjectLogo url={`${asset}models/lg-vagas-logo.glb`} poster={`${asset}projects/lg-vagas-logo.webp`} name="LG Vagas" />
    <div className="project-card__description">
      <p className="project-card__eyebrow">Projeto em equipe</p>
      <h3 id="lg-vagas-title" className="cursor-target" data-cursor-label="LG Vagas"><span data-cursor-bounds>LG Vagas <span>· Empregos e serviços</span></span></h3>
      <p>Plataforma desenvolvida para conectar candidatos, empresas e prestadores de serviços em um único ambiente. A solução reúne publicação de vagas, candidaturas, currículos e anúncios de serviços.</p>
      <p className="project-card__status">Em desenvolvimento</p>
      <p className="project-card__tech">Tecnologias <InlineRotatingText texts={['C#', 'ASP.NET Core', 'JavaScript', 'PostgreSQL', 'Supabase']} accessibleText="C#, ASP.NET Core, JavaScript, PostgreSQL e Supabase" label="Tecnologias do LG Vagas" /></p>
      <ProjectActions name="LG Vagas" githubUrl="https://github.com/CRH535/LG_Vagas" />
    </div>
  </article>,
}];

export function Projects() {
  return (
    <section id="projects" className="projects" aria-labelledby="projects-title">
      <h2 id="projects-title" className="section-label">PROJETOS</h2>
      <div className="projects__list">
        {projects.map(project => <ProjectCardFrame key={project.id}>
          <MagicBento className="projects__bento" items={[project]} columns={1}
            rowHeight={205} gap={12} radius={15} glowColor={readThemeColor('effect')}
            spotlightRadius={280} particleCount={90} textAutoHide
            enableBorderGlow={false} enableSpotlight enableStars enableTilt={false}
            enableMagnetism={false} clickEffect={false} />
        </ProjectCardFrame>)}
      </div>
    </section>
  );
}
