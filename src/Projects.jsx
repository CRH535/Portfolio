import MagicBento from './components/MagicBento';
import { ProjectLogo } from './ProjectLogo';
import InlineRotatingText from './components/InlineRotatingText';
import ProjectCardFrame from './components/ProjectCardFrame';
import ProjectActions from './components/ProjectActions';
import { readThemeColor } from './theme';
import './projects.css';

const projects = [{
  id: 'bovitrack',
  content: <article className="project-card" aria-labelledby="bovitrack-title">
    <ProjectLogo url={`${import.meta.env.BASE_URL}models/bovitrack-logo.glb`} name="BoviTrack" />
    <div className="project-card__description">
      <h3 id="bovitrack-title" className="cursor-target" data-cursor-label="BoviTrack"><span data-cursor-bounds>BoviTrack <span>— Gestão Pecuária</span></span></h3>
      <p>Sistema web desenvolvido para facilitar a rotina de produtores rurais, reunindo o gerenciamento de propriedades, animais e lotes com o controle de vacinação, pesagens, desmamas, produção leiteira e finanças. Oferece dashboards, previsão do tempo e acesso individualizado por usuário em uma interface responsiva, com temas claro e escuro.</p>
      <p>Construído com <InlineRotatingText texts={['React', 'Node.js', 'Express', 'PostgreSQL', 'Supabase']} accessibleText="React, Node.js, Express e PostgreSQL integrado ao Supabase" label="Tecnologias" />, o projeto segue em evolução.</p>
      <ProjectActions name="BoviTrack" githubUrl="https://github.com/CRH535/BoviTrack__Sistema-full-stack-para-gestao-pecuaria" siteUrl="https://bovitrack-xi.vercel.app/" />
    </div>
    <span className="project-status project-status--ready">Já utilizável <span className="project-status__check" aria-hidden="true">✔</span></span>
  </article>,
}, {
  id: 'lg-vagas',
  content: <article className="project-card" aria-labelledby="lg-vagas-title">
    <ProjectLogo url={`${import.meta.env.BASE_URL}models/lg-vagas-logo.glb`} name="LG Vagas" />
    <div className="project-card__description">
      <h3 id="lg-vagas-title" className="cursor-target" data-cursor-label="LG Vagas"><span data-cursor-bounds>LG Vagas <span>— Empregos e Serviços</span></span></h3>
      <p>Plataforma web desenvolvida em equipe para conectar candidatos, empresas e prestadores de serviços. Reúne busca e publicação de vagas, candidaturas, oportunidades salvas, perfis profissionais e envio de currículos. Também permite divulgar e solicitar serviços, acompanhar candidaturas e gerenciar anúncios, com uma área administrativa para moderação e controle de usuários.</p>
      <p>Construído com <InlineRotatingText texts={['C#', 'ASP.NET Core', 'JavaScript', 'PostgreSQL', 'Supabase']} accessibleText="C#, ASP.NET Core, JavaScript e PostgreSQL integrado ao Supabase" label="Tecnologias" />, o projeto utiliza autenticação de usuários e permissões de acesso aos dados.</p>
      <ProjectActions name="LG Vagas" githubUrl="https://github.com/CRH535/LG_Vagas" />
    </div>
    <span className="project-status">Em desenvolvimento</span>
  </article>,
}];

export function Projects() {
  return (
    <section id="projects" className="projects" aria-labelledby="projects-title">
      <h2 id="projects-title" className="section-label cursor-target" data-cursor-label="MEUS PROJETOS"><span data-cursor-bounds>MEUS PROJETOS</span></h2>
      <div className="projects__list">
        {projects.map(project => <ProjectCardFrame key={project.id}>
          <MagicBento className="projects__bento" items={[project]} columns={1}
            rowHeight={205} gap={12} radius={15} glowColor={readThemeColor('primary')}
            spotlightRadius={280} particleCount={120} textAutoHide
            enableBorderGlow={false} enableSpotlight enableStars enableTilt={false}
            enableMagnetism={false} clickEffect={false} intro />
        </ProjectCardFrame>)}
      </div>
    </section>
  );
}
