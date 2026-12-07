import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';

const ModelViewer = lazy(() => import('./components/ModelViewer'));

class ViewerBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <p className="project-logo__status">Não foi possível carregar a logo 3D.</p> : this.props.children;
  }
}

export function ProjectLogo({ url, name }) {
  const root = useRef(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: '200px' });
    observer.observe(root.current);
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    query.addEventListener('change', sync);
    return () => { observer.disconnect(); query.removeEventListener('change', sync); };
  }, []);

  return (
    <figure ref={root} className="project-logo" aria-label={`Logo 3D do ${name}`} data-model-name={name} data-model-state={loaded ? 'ready' : near ? 'loading' : 'idle'}>
      <ViewerBoundary>
        {near && <Suspense fallback={<p className="project-logo__status">Carregando logo 3D…</p>}>
          {!loaded && <p className="project-logo__status" role="status">Carregando logo 3D…</p>}
          <ModelViewer url={url} modelLabel={`Logo 3D do ${name}`} width="100%" height="100%"
            environment="none" exposure={1.1} fit={0.88} startAngle={-12} tilt={0}
            autoRotate={!reduced} autoRotateSpeed={0.36} float={reduced ? 0 : 0.15}
            hoverTilt={0} intro={reduced ? 'none' : 'rise'} shadow={false}
            onModelLoaded={() => setLoaded(true)} />
        </Suspense>}
      </ViewerBoundary>
      <figcaption>Arraste para girar · Ctrl + rolagem para zoom</figcaption>
    </figure>
  );
}
