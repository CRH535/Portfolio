import LogoLoop from './components/LogoLoop';
import './tool-strip.css';

const tools = [
  ['JavaScript', 'javascript'], ['Python', 'python'], ['React', 'react'],
  ['HTML5', 'html5'], ['CSS3', 'css3'], ['Node.js', 'nodejs'],
  ['Express', 'express'], ['C#', 'csharp'], ['ASP.NET Core', 'dotnetcore'],
  ['PostgreSQL', 'postgresql'], ['Supabase', 'supabase'],
  ['Arduino', 'arduino'], ['Git', 'git'], ['GitHub', 'github'],
  ['Vercel', 'vercel'], ['Vite', 'vitejs'],
];

const logos = tools.map(([name, icon]) => ({
  title: name,
  ariaLabel: name,
  node: <span className="tool-chip" data-cursor-label={name}>
    <img className={['express', 'github', 'vercel'].includes(icon) ? 'tool-chip__mono' : undefined}
      src={`${import.meta.env.BASE_URL}icons/${icon}.svg`} width="30" height="30" alt="" draggable={false} />
    <span>{name}</span>
  </span>,
}));

export function ToolStrip() {
  return (
    <section className="tool-strip" aria-labelledby="tool-strip-title">
      <h3 id="tool-strip-title">FERRAMENTAS DO DIA A DIA</h3>
      <LogoLoop logos={logos} logoHeight={30} speed={50} gap={42}
        magnify={0.8 / 3} muted={0.7} scaleOnHover={false} step={false} pauseOnHover scrollBoost={0.25}
        labels="hover" ariaLabel="Tecnologias e ferramentas" />
    </section>
  );
}
