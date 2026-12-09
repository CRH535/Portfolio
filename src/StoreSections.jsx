import './store-sections.css';

const solutions = [
  {
    title: 'Pedidos sem planilhas espalhadas',
    description: 'Quando os pedidos ficam em mensagens e planilhas diferentes, é fácil perder o que ainda falta entregar. Posso criar um painel para reunir os pedidos e acompanhar o status de cada um.',
  },
  {
    title: 'Catálogo fácil de atualizar',
    description: 'Se mudar um preço exige refazer a lista toda, posso criar um catálogo com fotos e informações que você atualiza em um só lugar e compartilha por link.',
  },
  {
    title: 'Gestão para acompanhar a rotina da loja',
    description: 'Quando o dia termina e ainda é preciso juntar várias anotações, posso criar um painel para consultar o estoque, as pendências e o movimento da loja.',
  },
];

const steps = [
  { title: 'Entendo a rotina do seu negócio', description: 'Conversamos sobre como sua loja funciona hoje e o que você mais precisa organizar.' },
  { title: 'Envio uma proposta com escopo e prazo', description: 'A proposta descreve as funções do sistema, as etapas e o prazo para você avaliar antes de decidir.' },
  { title: 'Entrego o sistema e oriento sua equipe', description: 'Na entrega, mostro como usar o sistema nas tarefas que fazem parte do dia a dia da loja.' },
];

export function Solutions() {
  return (
    <section id="solutions" className="store-section" aria-labelledby="solutions-title">
      <h2 id="solutions-title" className="store-section__title">O que posso fazer pela sua loja</h2>
      <div className="store-section__grid">
        {solutions.map(({ title, description }) => (
          <article className="store-section__card" key={title}>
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
      <h2 id="process-title" className="store-section__title">Como funciona a contratação</h2>
      <ol className="store-section__grid store-section__steps">
        {steps.map(({ title, description }) => (
          <li className="store-section__card" key={title}>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
