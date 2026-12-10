import gsap from 'gsap';
import { createHeroPortrait } from './heroPortrait';
import { createHeroIntro } from './heroIntro';

const INTRO_TIMEOUT_MS = 10_000;

let introHasRun = false;

function lockPageForIntro(root) {
  const page = document.documentElement;
  const regions = [document.querySelector('.site-header'), root.closest('main')]
    .filter(region => region && !region.inert);
  const status = document.getElementById('intro-status');
  regions.forEach(region => { region.inert = true; });
  page.toggleAttribute('data-intro-scrollbar', page.clientWidth < window.innerWidth);
  page.dataset.introLocked = 'true';
  if (status) status.textContent = 'Animação de abertura em andamento.';

  return () => {
    delete page.dataset.introLocked;
    page.removeAttribute('data-intro-scrollbar');
    regions.forEach(region => { region.inert = false; });
    if (status) status.textContent = '';
  };
}

export function createHeroAnimation(root, content) {
  const title = root.querySelector('.hero__title');
  const tagline = root.querySelector('.hero__tagline');
  const ink = root.querySelector('.hero__ink');
  const copy = root.querySelector('.hero-intro__text');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timeline, portrait, unlockPage;
  let startFrame = 0;
  let introTimeout = 0;
  let disposed = false;
  let finished = false;

  function releaseIntro() {
    clearTimeout(introTimeout);
    unlockPage?.();
    unlockPage = undefined;
  }

  function finish() {
    if (disposed || finished) return;
    finished = true;
    introHasRun = true;
    cancelAnimationFrame(startFrame);
    timeline?.kill();
    releaseIntro();
    ink.hidden = true;
    copy.hidden = true;
    root.dataset.introState = 'complete';
    root.dataset.introPhase = 'complete';
    gsap.set([title, tagline], { clearProps: 'transform,opacity' });
    portrait?.draw(1);
  }

  function onMotionChange() {
    if (motion.matches) finish();
  }

  try {
    portrait = createHeroPortrait(root.querySelector('.hero__portrait'), finish);
    if (!portrait || introHasRun || motion.matches || window.scrollY > 1
      || (location.hash && location.hash !== '#home')) {
      finish();
    } else {
      root.dataset.introState = 'playing';
      gsap.set(title, { opacity: 0 });
      unlockPage = lockPageForIntro(root);
      introTimeout = window.setTimeout(finish, INTRO_TIMEOUT_MS);

      // Wait one frame so React's development remount cannot start a second timeline.
      startFrame = requestAnimationFrame(() => {
        if (finished || disposed) return;
        introHasRun = true;
        try {
          timeline = createHeroIntro(root, content, portrait, finish);
          if (!timeline) finish();
        } catch (error) {
          console.warn('Intro unavailable; HTML content preserved.', error);
          finish();
        }
      });
    }
  } catch (error) {
    console.warn('Intro unavailable; HTML content preserved.', error);
    finish();
  }

  motion.addEventListener('change', onMotionChange);
  let previous = root.getBoundingClientRect();
  // The browser toolbar can resize the visual viewport while the hero stays put.
  // Finish early only if the layout used to position the effects actually changes.
  const resizeObserver = new ResizeObserver(() => {
    const rect = root.getBoundingClientRect();
    if (Math.abs(rect.width - previous.width) <= 1 && Math.abs(rect.height - previous.height) <= 1) return;
    previous = rect;
    if (!finished) finish();
    portrait?.resize();
  });
  resizeObserver.observe(root);

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(startFrame);
      timeline?.kill();
      releaseIntro();
      ink.hidden = true;
      copy.hidden = true;
      portrait?.dispose();
      resizeObserver.disconnect();
      motion.removeEventListener('change', onMotionChange);
    },
  };
}
