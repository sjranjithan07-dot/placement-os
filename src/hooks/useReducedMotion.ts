import { useState, useEffect } from 'react';
import { useUIStore } from '../store/uiStore';

/**
 * Custom hook to detect if the user or system prefers reduced motion.
 * Respects both:
 * 1. System accessibility setting: window.matchMedia('(prefers-reduced-motion: reduce)')
 * 2. In-app user preference setting: useUIStore.getState().reducedMotion
 */
export function useReducedMotion(): boolean {
  const storeReducedMotion = useUIStore((state) => state.reducedMotion);
  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemReducedMotion(e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      mediaQuery.addListener(handleChange);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, []);

  return storeReducedMotion || systemReducedMotion;
}

export default useReducedMotion;
