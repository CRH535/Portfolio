import { useState } from 'react';
import './skills.css';

const skills = [
  {
    id: 'web',
    title: 'Desenvolvimento web e interfaces',
    description: 'Desenvolvo interfaces responsivas com componentes reutilizáveis, navegação entre páginas, formulários e dashboards conectados a APIs. Também trabalho com temas claro e escuro, animações e elementos 3D para criar experiências interativas.',
    technologies: 'React · JavaScript · HTML5 · CSS3 · React Router · Vite · GSAP · Motion · Canvas 2D · Three.js · React Three Fiber',
  },
  {
    id: 'backend',
    title: 'Backend e APIs',
    description: 'Construo APIs e aplicações MVC com regras de negócio, validação de dados e integração com serviços externos. Nos meus projetos, trabalho com autenticação, sessões, permissões de acesso e envio de e-mails de verificação.',
    technologies: 'Node.js · Express · C# · ASP.NET Core · MVC · APIs REST · JWT · Supabase Auth · Resend',
  },
  {
    id: 'database',
    title: 'Bancos de dados',
    description: 'Organizo dados e relacionamentos para sistemas de gestão, com consultas SQL, migrações e regras de integridade. Trabalho com PostgreSQL no Supabase, integração com o backend e políticas de acesso aos dados por usuário.',
    technologies: 'PostgreSQL · SQL · Supabase · Entity Framework Core · Npgsql · Migrações · RLS',
  },
  {
    id: 'quality',
    title: 'Testes e publicação',
    description: 'Valido regras de negócio e fluxos de uso com testes automatizados, incluindo cenários de interface no navegador. Uso Git e GitHub para versionamento e configuro verificações de código, builds e publicação com GitHub Actions, Vercel e GitHub Pages.',
    technologies: 'Node.js Test Runner · Playwright · ESLint · Git · GitHub · GitHub Actions · Vercel · GitHub Pages',
  },
  {
    id: 'ai',
    title: 'Estudos em inteligência artificial',
    description: 'Direciono parte dos meus estudos à inteligência artificial e ao uso de Python, buscando entender como aplicar esses conhecimentos ao desenvolvimento de software e a problemas do campo. É uma área que sigo aprofundando na minha formação.',
    technologies: 'Python · Inteligência artificial',
  },
];

export function Skills() {
  const [openSkill, setOpenSkill] = useState(null);

  return <section id="skills" className="skills" aria-labelledby="skills-title">
    <h3 id="skills-title" className="section-label cursor-target" data-cursor-label="Competências técnicas">
      <span data-cursor-bounds>COMPETÊNCIAS TÉCNICAS</span>
    </h3>
    <div className="skills__list">
      {skills.map(skill => {
        const expanded = openSkill === skill.id;
        return <article key={skill.id} className="skills__item" data-expanded={expanded}>
          <h4>
            <button id={`skill-${skill.id}`} type="button" className="skills__trigger"
              aria-expanded={expanded} aria-controls={`skill-panel-${skill.id}`}
              data-cursor-label={skill.title}
              onClick={() => setOpenSkill(expanded ? null : skill.id)}>
              <span>{skill.title}</span>
              <span className="skills__indicator" aria-hidden="true" />
            </button>
          </h4>
          <div id={`skill-panel-${skill.id}`} className="skills__panel" role="region"
            aria-labelledby={`skill-${skill.id}`} aria-hidden={!expanded} inert={!expanded}>
            <div className="skills__panel-inner">
              <div className="skills__details">
                <p>{skill.description}</p>
                <p className="skills__technologies">{skill.technologies}</p>
              </div>
            </div>
          </div>
        </article>;
      })}
    </div>
  </section>;
}
