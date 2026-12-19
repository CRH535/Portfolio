export function startWhenVisible(element, setup, rootMargin = '0px') {
  if (!element) return undefined;
  let cleanup;
  let pending = true;
  const observer = new IntersectionObserver(entries => {
    if (!pending || !entries.some(entry => entry.isIntersecting)) return;
    pending = false;
    observer.disconnect();
    cleanup = setup();
  }, { rootMargin });
  observer.observe(element);
  return () => {
    pending = false;
    observer.disconnect();
    cleanup?.();
  };
}
