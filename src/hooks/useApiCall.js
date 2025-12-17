import { useState, useRef, useCallback } from 'react';

/**
 * Custom hook to prevent duplicate API calls
 * Tracks in-flight requests and prevents duplicate calls
 */
export const useApiCall = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inFlightRef = useRef(new Set());

  const execute = useCallback(async (apiCall, requestId = null) => {
    // Generate request ID if not provided
    const id = requestId || `${Date.now()}-${Math.random()}`;

    // Check if request is already in flight
    if (inFlightRef.current.has(id)) {
      return { loading: true, error: null };
    }

    // Mark as in flight
    inFlightRef.current.add(id);
    setLoading(true);
    setError(null);

    try {
      const result = await apiCall();
      return { data: result, loading: false, error: null };
    } catch (err) {
      setError(err);
      return { data: null, loading: false, error: err };
    } finally {
      inFlightRef.current.delete(id);
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    inFlightRef.current.clear();
    setLoading(false);
    setError(null);
  }, []);

  return { execute, loading, error, reset };
};

