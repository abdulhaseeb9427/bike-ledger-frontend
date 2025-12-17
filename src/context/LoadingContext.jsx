import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { loadingManager } from '@/utils/loadingManager';

const LoadingContext = createContext(null);

/**
 * Loading Context Provider
 * Manages global loading state for all API calls
 */
export const LoadingProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [loadingCount, setLoadingCount] = useState(0);

  const startLoading = useCallback(() => {
    setLoadingCount((prev) => {
      const newCount = prev + 1;
      setLoading(newCount > 0);
      return newCount;
    });
  }, []);

  const stopLoading = useCallback(() => {
    setLoadingCount((prev) => {
      const newCount = Math.max(0, prev - 1);
      setLoading(newCount > 0);
      return newCount;
    });
  }, []);

  const resetLoading = useCallback(() => {
    setLoadingCount(0);
    setLoading(false);
  }, []);

  // Connect loading manager to context
  useEffect(() => {
    loadingManager.setCallbacks(startLoading, stopLoading);
  }, [startLoading, stopLoading]);

  return (
    <LoadingContext.Provider
      value={{
        loading,
        loadingCount,
        startLoading,
        stopLoading,
        resetLoading,
      }}
    >
      {children}
    </LoadingContext.Provider>
  );
};

/**
 * Hook to access loading context
 */
export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within LoadingProvider');
  }
  return context;
};

