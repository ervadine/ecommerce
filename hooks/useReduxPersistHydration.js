// hooks/useReduxPersistHydration.js
import { useEffect, useState } from 'react';
import { persistor } from '../store/store';

export const useReduxPersistHydration = () => {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Check if already hydrated
    if (persistor.getState().bootstrapped) {
      setIsHydrated(true);
      return;
    }

    // Subscribe to hydration completion
    const unsubscribe = persistor.subscribe(() => {
      const { bootstrapped } = persistor.getState();
      if (bootstrapped) {
        setIsHydrated(true);
        unsubscribe();
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return isHydrated;
};