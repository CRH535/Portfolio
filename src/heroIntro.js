import gsap from 'gsap';
import { createHeroInk } from './heroInk';
import { readThemeColor } from './theme';

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}';
const clamp = value => Math.max(0, Math.min(1, value));

function decode(from, to, progress) {
  const count = Math.round(from.length + (to.length - from.length) * clamp(progress / .65));
  const tick = Math.floor(progress * 32);
  return Array.from({ length: count }, (_, i) => {
    if (progress >= .27 + .66 * (i + 1) / to.length) return to[i] ?? '';
    if (progress < .1) return from[i] ?? '';
    if (to[i] === ' ') return ' ';
    return CHARACTERS[(tick * (i + 5) + i * 13) % CHARACTERS.length];
  }).join('');
}

function typography(element, weight) {
  const style = getComputedStyle(element);
  return {
    fontSize: style.fontSize,
    lineHeight: style.lineHeight,
    fontWeight: weight ?? style.fontWeight,
    letterSpacing: style.letterSpacing === 'normal' ? '0px' : style.letterSpacing,
    color: style.color,
  };
}

export function createHeroIntro(root, content, portrait, finish) {
  const canvas = root.querySelector('.hero__ink');
  const copy = root.querySelector('.hero-intro__text');
  const [lead, role] = copy.children;
  const title = root.querySelector('.hero__title');
  const wordmark = root.querySelector('.hero__title-wordmark');
  const tagline = root.querySelector('.hero__tagline');
  const bounds = root.getBoundingClientRect();
  const viewport = window.visualViewport;
  const visibleWidth = viewport?.width ?? window.innerWidth;
  const visibleHeight = viewport?.height ?? window.innerHeight;
  const center = {
    x: Math.min(bounds.right, visibleWidth) / 2 - bounds.left / 2,
    y: Math.min(bounds.bottom, visibleHeight) / 2 - bounds.top / 2,
  };
  const ink = createHeroInk(canvas, bounds, center);
  if (!ink) return null;

  const phrase = `${content.taglineLead} ${content.taglineRole}`;
  const taglineStyle = typography(tagline, 700);
  const titleStyle = typography(wordmark);
  const green = readThemeColor('primary', root);
  const nameSize = Math.min(77, visibleWidth * .092);
  const phase = value => { root.dataset.introPhase = value; };
  const setCopy = (text, secondary = '') => {
    lead.textContent = text;
    role.textContent = secondary;
    role.hidden = !secondary;
  };

  copy.hidden = false;
  copy.dataset.kind = 'name';
  gsap.set(copy, {
    left: center.x,
    top: center.y,
    opacity: 0,
    fontSize: nameSize,
    lineHeight: nameSize * 1.08,
    fontWeight: 800,
    letterSpacing: -nameSize * .025,
    color: green,
  });
  setCopy(content.name);
  const formName = ink.prepareName(lead);
  if (!formName) return null;
  canvas.hidden = false;

  const timeline = gsap.timeline({ onComplete: finish });
  const animate = (duration, draw, position) => {
    const progress = { value: 0 };
    timeline.to(progress, {
      value: 1,
      duration,
      ease: 'none',
      onUpdate: () => draw(progress.value),
    }, position);
  };
  const placeAtCopy = (element, destination = element) => {
    const from = copy.getBoundingClientRect();
    const to = destination.getBoundingClientRect();
    gsap.set(element, {
      x: from.left + from.width / 2 - to.left - to.width / 2,
      y: from.top + from.height / 2 - to.top - to.height / 2,
      opacity: 1,
    });
  };

  phase('drop');
  ink.drop(0);
  animate(.55, ink.drop);
  timeline.call(() => {
    phase('impact');
    ink.impact(0);
  });
  animate(.48, ink.impact);
  timeline.call(() => phase('name-forming'));
  animate(.7, formName);
  timeline.call(() => {
    phase('name');
    canvas.hidden = true;
    ink.clear();
    gsap.set(copy, { opacity: 1 });
  });

  timeline.call(() => phase('decode-tagline'), [], '+=.21');
  timeline.to(copy, { ...taglineStyle, duration: .52, ease: 'power2.inOut', autoRound: false });
  animate(.52, progress => setCopy(decode(content.name, phrase, progress)), '<');
  timeline.call(() => {
    phase('tagline');
    copy.dataset.kind = 'tagline';
    setCopy(content.taglineLead, content.taglineRole);
  });
  timeline.call(() => {
    phase('split');
    placeAtCopy(tagline);
  }, [], '+=.21');
  timeline.to(tagline, { x: 0, y: 0, duration: .56, ease: 'power3.inOut' });
  timeline.call(() => {
    gsap.set(tagline, { clearProps: 'transform' });
    phase('tagline-landed');
  });

  timeline.call(() => {
    phase('decode-portfolio');
    copy.dataset.kind = 'portfolio';
    copy.style.removeProperty('color');
    setCopy(phrase);
  }, [], '+=.15');
  // Grow the center copy during decoding. The legible title travels at its real size.
  timeline.to(copy, {
    fontSize: titleStyle.fontSize,
    lineHeight: titleStyle.lineHeight,
    fontWeight: titleStyle.fontWeight,
    letterSpacing: titleStyle.letterSpacing,
    duration: .56,
    ease: 'power2.in',
    autoRound: false,
  });
  animate(.56, progress => setCopy(decode(phrase, content.title, progress)), '<');
  timeline.call(() => {
    phase('portfolio');
    setCopy(content.title);
  });
  timeline.call(() => {
    phase('portfolio-flight');
    placeAtCopy(title, wordmark);
    copy.hidden = true;
  }, [], '+=.23');
  timeline.to(title, { x: 0, y: 0, duration: .63, ease: 'power3.inOut' });
  timeline.call(() => {
    gsap.set(title, { clearProps: 'transform' });
    if (!portrait.ready) {
      finish();
      return;
    }
    phase('portrait');
    portrait.draw(0);
  });
  animate(1.16, portrait.draw);
  return timeline;
}
