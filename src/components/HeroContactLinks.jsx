import { quoteLabel, quoteUrl } from '../siteContent';

export default function HeroContactLinks() {
  return (
    <div className="hero__actions">
      <a className="hero__contact-link" href={quoteUrl} target="_blank" rel="noopener noreferrer">
        {quoteLabel} <span aria-hidden="true">↗</span>
      </a>
      <a className="hero__projects-link" href="#projects">
        Ver projetos <span aria-hidden="true">↓</span>
      </a>
    </div>
  );
}
