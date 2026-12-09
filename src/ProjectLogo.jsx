import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';

const ModelViewer = lazy(() => import('./components/ModelViewer'));

class ViewerBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function ProjectLogo({ url, poster, name }) {
  const root = useRef(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const figure = root.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: '200px' });
    observer.observe(figure);
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    const onContextLost = () => setFailed(true);
    query.addEventListener('change', sync);
    figure.addEventListener('webglcontextlost', onContextLost, true);
    return () => {
      observer.disconnect();
      query.removeEventListener('change', sync);
      figure.removeEventListener('webglcontextlost', onContextLost, true);
    };
  }, []);

  const ready = loaded && !failed;
  return (
    <figure ref={root} className="project-logo" data-model-name={name} data-model-state={ready ? 'ready' : failed ? 'fallback' : 'poster'}>
      <img className="project-logo__poster" src={poster} alt={`Logo de ${name}`} loading="lazy" hidden={ready} />
      {near && !failed && (
        <div className="project-logo__viewer" inert={!ready}>
          <ViewerBoundary onFailure={() => setFailed(true)}>
            <Suspense fallback={null}>
              <ModelViewer url={url} modelLabel={`Logo 3D de ${name}`} width="100%" height="100%"
                environment="none" exposure={1.1} fit={0.78} startAngle={-12} tilt={0}
                autoRotate={!reduced} autoRotateSpeed={0.36} float={reduced ? 0 : 0.15}
                hoverTilt={0} intro="none" shadow={false}
                onModelLoaded={() => setLoaded(true)} />
            </Suspense>
          </ViewerBoundary>
        </div>
      )}
      {ready && <figcaption>Arraste para girar</figcaption>}
    </figure>
  );
}
