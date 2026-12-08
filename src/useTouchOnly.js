import { useEffect, useState } from 'react';

const touchQuery = '(max-width: 700px), (hover: none) and (pointer: coarse)';

export function useTouchOnly() {
  const [touchOnly, setTouchOnly] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(touchQuery).matches
  );

  useEffect(() => {
    const query = window.matchMedia(touchQuery);
    const sync = () => setTouchOnly(query.matches);
    query.addEventListener('change', sync);
    sync();
    return () => query.removeEventListener('change', sync);
  }, []);

  return touchOnly;
}
