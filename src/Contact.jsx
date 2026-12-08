import { useEffect, useState } from 'react';
import './contact.css';
import ContactFlames from './components/ContactFlames';
import ElectricBorder from './components/ElectricBorder';
import { VenomButton } from './components/VenomButton';
import { useTouchOnly } from './useTouchOnly';
import CardParticles from './components/CardParticles';
import { readThemeColor } from './theme';

const githubUrl = 'https://github.com/CRH535';
const email = 'chrisheverton@gmail.com';

export function Contact() {
  const touchOnly = useTouchOnly();
  const [messageHovered, setMessageHovered] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setMotionAllowed(!query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const electricActive = (messageHovered || touchOnly) && motionAllowed;

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact__stage">
        <ContactFlames />
        <p className="section-label contact__eyebrow">CONTATO</p>
        <h2 id="contact-title" className="cursor-target" data-cursor-label="O próximo passo da sua ideia pode começar aqui.">
          <span data-cursor-bounds>O próximo passo da sua ideia pode <em>começar aqui.</em></span>
        </h2>
        <div className="contact__body">
          <div className="contact__message-shell" data-electric-active={electricActive}
            onPointerEnter={event => { if (event.pointerType === 'mouse') setMessageHovered(true); }}
            onPointerLeave={() => setMessageHovered(false)}>
            <ElectricBorder className="contact__message" color={readThemeColor('primary')}
              speed={1} chaos={0.5} spread={0.6} thickness={1.5} strands={3}
              glow={0.42} intensity={0.7} arcs={0.1} flicker={0}
              borderRadius={24} offset={0} cursorRadius={90}
              active={electricActive} interactive={false} intro>
              <CardParticles />
              <p>Quer desenvolver um site, criar um sistema ou melhorar um projeto existente? Envie uma mensagem e vamos conversar sobre a solução que você precisa.</p>
              <VenomButton className="contact__whatsapp" href="https://wa.me/5534996665968"
                ariaLabel="Vamos conversar pelo WhatsApp (abre em nova aba)" describedBy="contact-response-note"
                cursor="native" height={144} sense={200} reach={135} release={175} strands={5}
                label={<>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11.9 11.9 0 0 0 12 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6A12 12 0 0 0 24 12c0-3.2-1.2-6.2-3.5-8.5ZM12 22a10 10 0 0 1-5.1-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A10 10 0 1 1 12 22Zm5.5-7.5c-.3-.1-1.8-.9-2.1-1s-.5-.1-.7.2-.8 1-1 1.1-.3.2-.6 0a8.2 8.2 0 0 1-2.5-1.5 9.3 9.3 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.5s1.1 2.9 1.3 3.1c.1.2 2.1 3.3 5.1 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2.1-1.4s.3-1.3.2-1.4-.3-.2-.6-.4Z" /></svg>
                <span>Vamos conversar pelo WhatsApp</span>
                </>} />
              <p id="contact-response-note" className="contact__response-note">Pelo WhatsApp, a resposta é mais rápida.</p>
            </ElectricBorder>
          </div>
          <div className="contact__channels" aria-label="Canais de contato">
            <a className="contact__channel contact__link" href={`mailto:${email}`}>
              <CardParticles />
              <span className="contact__channel-label">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></svg>
                E-mail
              </span><span className="contact__channel-detail">{email}</span>
            </a>
            <a className="contact__channel contact__link" href="https://www.instagram.com/chais.k9/" target="_blank" rel="noopener noreferrer" aria-label="Instagram de Chris (abre em nova aba)">
              <CardParticles />
              <span className="contact__channel-label">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
                Instagram
              </span><span className="contact__channel-detail">@chais.k9</span>
            </a>
            <a className="contact__channel contact__link" href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub de Chris Heverton (abre em nova aba)">
              <CardParticles />
              <span className="contact__channel-label">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.64-1.33-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg>
                GitHub
              </span><span className="contact__channel-detail">@CRH535 <span aria-hidden="true">↗</span></span>
            </a>
          </div>
        </div>
      </div>
      <footer className="contact__footer">
        <p>© {new Date().getFullYear()} Chris Heverton. All rights reserved.</p>
        <nav className="contact__footer-nav" aria-label="Navegação do rodapé">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#skills">Service</a>
          <a href="#projects">Projects</a>
          <span className="contact__footer-divider" aria-hidden="true" />
          <a href="#contact">Contact</a>
          <a href={githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
      </footer>
    </section>
  );
}
