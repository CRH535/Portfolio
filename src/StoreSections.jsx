import CardParticles from './components/CardParticles';
import InlineRotatingText from './components/InlineRotatingText';
import { quoteLabel, quoteUrl } from './siteContent';
import './store-sections.css';

const serviceTopics = ['pedidos', 'produtos', 'processos'];

const solutions = [
  {
    title: 'Sistema de pedidos',
    description: 'Reúna os pedidos em um só lugar e veja o que chegou, o que está em andamento e o que já foi entregue.',
    icon: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>,
  },
  {
    title: 'Catálogo online',
    description: 'Mostre fotos, preços e detalhes dos produtos em um só link, sem precisar enviar cada imagem por mensagem.',
    icon: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></>,
  },
  {
    title: 'Sistema de gestão',
    description: 'Organize a rotina da equipe em um painel onde todos podem consultar tarefas, responsáveis e pendências.',
    icon: <><circle cx="12" cy="8.5" r="4" /><path d="M4.5 21v-2.5a7.5 7.5 0 0 1 15 0V21" /></>,
  },
];

const steps = [
  { title: 'Você me conta o que precisa', description: 'Conversamos sobre a rotina do seu negócio e definimos o que o sistema precisa resolver.' },
  { title: 'Eu preparo a proposta', description: 'Você recebe uma proposta com o que será entregue, o prazo e o valor.' },
  { title: 'Desenvolvimento e entrega', description: 'Você acompanha o progresso e testa o sistema antes da entrega.' },
];

export function Solutions() {
  return (
    <section id="solutions" className="store-section store-section--services" aria-labelledby="solutions-title">
      <p className="section-label" aria-hidden="true">SERVIÇOS</p>
      <h2 id="solutions-title" className="store-section__title">
        Soluções para organizar seus{' '}
        <InlineRotatingText texts={serviceTopics} accessibleText="pedidos, produtos e processos" label="Pedidos, produtos e processos" />
      </h2>
      <div className="store-section__grid">
        {solutions.map(({ title, description, icon }) => (
          <article className="store-section__card" key={title}>
            <CardParticles />
            <span className="store-section__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
            </span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section id="process" className="store-section store-section--process" aria-labelledby="process-title">
      <header>
        <p className="section-label" aria-hidden="true">CONTRATAÇÃO</p>
        <h2 id="process-title" className="store-section__title">Como funciona <em>a contratação</em></h2>
      </header>
      <div className="store-section__process-content">
        <ol className="store-section__steps" role="list">
          {steps.map(({ title, description }, index) => (
            <li className="store-section__card" key={title}>
              <CardParticles />
              <span className="store-section__step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
        <a className="store-section__quote" href={quoteUrl} target="_blank" rel="noopener noreferrer">
          {quoteLabel}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg>
        </a>
      </div>
    </section>
  );
}
