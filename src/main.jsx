import React from 'react';
import { createRoot } from 'react-dom/client';
import { Hero } from './Hero';
import { About } from './About';
import { Projects } from './Projects';
import { SiteCursor } from './SiteCursor';
import { SectionBackground } from './SectionBackground';
import './hero.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><SiteCursor /><main><Hero /><div className="post-home" data-grid-scroll-root><SectionBackground /><div className="post-home__content"><About /><Projects /></div></div></main></React.StrictMode>,
);
