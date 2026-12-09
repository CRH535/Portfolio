import './theme.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Hero } from './Hero';
import SiteHeader from './components/SiteHeader';
import { About } from './About';
import { Projects } from './Projects';
import { Solutions, Process } from './StoreSections';
import { Contact } from './Contact';
import { SiteCursor } from './SiteCursor';
import './hero.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteCursor />
    <SiteHeader />
    <div id="intro-status" role="status" />
    <main id="conteudo" tabIndex={-1}>
      <Hero />
      <Solutions />
      <Projects />
      <Process />
      <About />
      <Contact />
    </main>
  </React.StrictMode>,
);
