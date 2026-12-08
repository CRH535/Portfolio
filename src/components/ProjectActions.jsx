import Magnet from './Magnet';

const spring = { stiffness: 380, damping: 40 };

function MagneticLink({ children, primary = false, ...props }) {
  return (
    <Magnet padding={150} magnetStrength={10} spring={spring} scale={1.1} tilt={5}
      wrapperClassName="project-actions__magnet">
      <a className={primary ? 'project-action project-action--primary' : 'project-action'}
        target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    </Magnet>
  );
}

export default function ProjectActions({ name, githubUrl, siteUrl }) {
  return (
    <div className="project-actions" aria-label={`Links do ${name}`}>
      <MagneticLink href={githubUrl} aria-label={`GitHub do ${name} (abre em nova aba)`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.64-1.33-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg>
        GitHub
      </MagneticLink>
      {siteUrl ? (
        <MagneticLink primary href={siteUrl} aria-label={`Acessar ${name} (abre em nova aba)`}>
          Acessar <span aria-hidden="true">↗</span>
        </MagneticLink>
      ) : (
        <button className="project-action project-action--offline" disabled aria-label={`${name} offline: sem hospedagem`}>
          <span className="project-action__offline-dot" aria-hidden="true" /> Offline
        </button>
      )}
    </div>
  );
}
