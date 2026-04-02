// hooks/useFocusRefresh.js
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

export const useFocusRefresh = (refreshCallback) => {
  useFocusEffect(
    useCallback(() => {
      // Call the refresh callback when screen comes into focus
      refreshCallback();
      
      // Optional: return cleanup function if needed
      return () => {
        // Cleanup logic if any
      };
    }, [refreshCallback])
  );
};