import { useState, useEffect, useCallback } from "react";

/**
 * usePersistedState — drop-in useState replacement that syncs to localStorage.
 *
 * Usage:
 *   const [val, setVal] = usePersistedState("my-key", defaultValue);
 *
 * - Reads from localStorage on first render (SSR-safe).
 * - Writes to localStorage on every update.
 * - If the stored value can't be parsed, falls back to initialValue.
 */
export function usePersistedState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? (JSON.parse(stored) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  // Persist every state change to localStorage
  useEffect(() => {
    try {
      if (state === null || state === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(state));
      }
    } catch {
      // Quota exceeded or private browsing — fail silently
    }
  }, [key, state]);

  const setPersistedState = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState(value);
    },
    []
  );

  return [state, setPersistedState];
}
