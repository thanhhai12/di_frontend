import { useEffect, useRef } from 'react';

export default function useDebouncedEffect(effect, deps, delay = 300) {
  const cleanupRef = useRef();
  useEffect(() => {
    const handler = setTimeout(() => {
      cleanupRef.current = effect();
    }, delay);
    return () => {
      clearTimeout(handler);
      if (typeof cleanupRef.current === 'function') {
        cleanupRef.current();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
