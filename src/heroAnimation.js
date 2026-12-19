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

export function createHeroAnimation(root, content, onComplete) {
  const title = root.querySelector('.hero__title');
  const tagline = root.querySelector('.hero__tagline');
  const ink = root.querySelector('.hero__ink');
  const copy = root.querySelector('.hero-intro__text');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timeline, portrait, unlockPage;
  let startFrame = 0;
  let introTimeout = 0;
  let watchdogStartedAt = 0;
  let watchdogRemaining = INTRO_TIMEOUT_MS;
  let disposed = false;
  let finished = false;
  let lastDropFrame = 0;
  let paceDrop = false;

  function pauseWatchdog() {
    if (!introTimeout) return;
    clearTimeout(introTimeout);
    introTimeout = 0;
    watchdogRemaining -= performance.now() - watchdogStartedAt;
  }

  function startWatchdog() {
    if (introTimeout) return;
    watchdogStartedAt = performance.now();
    introTimeout = window.setTimeout(() => {
      pauseWatchdog();
      if (!document.hidden) finish();
    }, Math.max(0, watchdogRemaining));
  }

  function releaseIntro() {
    pauseWatchdog();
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
    portrait?.prepare();
    portrait?.draw(1);
    onComplete();
  }

  function onMotionChange() {
    if (motion.matches) finish();
  }

  function onVisibilityChange() {
    if (disposed || finished) return;
    if (document.hidden) {
      cancelAnimationFrame(startFrame);
      startFrame = 0;
      lastDropFrame = 0;
      timeline?.pause();
      pauseWatchdog();
    } else if (timeline) {
      resumeIntro();
      startWatchdog();
    } else if (!startFrame) {
      // Wait for React's development remount and measure the visible layout.
      startFrame = requestAnimationFrame(startIntro);
    }
  }

  function drawDropFrame(now) {
    startFrame = 0;
    if (finished || disposed || document.hidden) return;
    // Preserve intermediate positions when a long task delays the next frame.
    const elapsed = lastDropFrame ? Math.min(now - lastDropFrame, 50) : 0;
    lastDropFrame = now;
    const impact = timeline.labels.impact;
    timeline.time(Math.min(impact, timeline.time() + elapsed / 1000));
    resumeIntro();
  }

  function resumeIntro() {
    if (paceDrop && timeline.time() < timeline.labels.impact) {
      if (!startFrame) startFrame = requestAnimationFrame(drawDropFrame);
    } else {
      timeline.play();
    }
  }

  function startIntro() {
    startFrame = 0;
    if (finished || disposed || document.hidden) return;
    introHasRun = true;
    try {
      timeline = createHeroIntro(root, content, portrait, finish);
      if (!timeline) {
        finish();
        return;
      }
      paceDrop = root.clientWidth <= 600;
      resumeIntro();
      startWatchdog();
    } catch (error) {
      console.warn('Intro unavailable; HTML content preserved.', error);
      finish();
    }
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
      document.addEventListener('visibilitychange', onVisibilityChange);
      onVisibilityChange();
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
    if (!finished && timeline) finish();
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
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motion.removeEventListener('change', onMotionChange);
    },
  };
}
