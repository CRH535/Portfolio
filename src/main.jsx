import React from 'react';
import { createRoot } from 'react-dom/client';
import { Hero, heroContent } from './Hero';
import SiteHeader from './components/SiteHeader';
import { About } from './About';
import { Projects } from './Projects';
import { Contact } from './Contact';
import { SiteCursor } from './SiteCursor';
import { SectionBackground } from './SectionBackground';
import './hero.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><SiteCursor /><SiteHeader name={heroContent.name} /><main><Hero /><div className="post-home" data-grid-scroll-root><SectionBackground /><div className="post-home__content"><About /><Projects /></div></div><Contact /></main></React.StrictMode>,
);
