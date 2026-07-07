import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";

const STORAGE_PREFIX = "personal-tools:v1";
const WRITE_DELAY_MS = 250;

function getStorageKey(key: string) {
  return `${STORAGE_PREFIX}:${key}`;
}

export function readDraft<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  const raw = window.localStorage.getItem(getStorageKey(key));
  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function removeDraft(key: string) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(getStorageKey(key));
}

export function useLocalDraft<T>(key: string, fallback: T) {
  const [draft, setDraft] = useState<{ key: string; value: T }>(() => ({
    key,
    value: readDraft(key, fallback),
  }));
  const storageKey = useMemo(() => getStorageKey(key), [key]);
  const value = draft.key === key ? draft.value : readDraft(key, fallback);

  useEffect(() => {
    if (draft.key !== key) {
      setDraft({ key, value: readDraft(key, fallback) });
    }
  }, [draft.key, fallback, key]);

  useEffect(() => {
    if (draft.key !== key) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      window.localStorage.setItem(storageKey, JSON.stringify(draft.value));
    }, WRITE_DELAY_MS);

    return () => window.clearTimeout(timeout);
  }, [draft.key, draft.value, key, storageKey]);

  const setValue: Dispatch<SetStateAction<T>> = (nextValue) => {
    setDraft((current) => {
      const currentValue =
        current.key === key ? current.value : readDraft(key, fallback);
      const resolvedValue =
        typeof nextValue === "function"
          ? (nextValue as (previous: T) => T)(currentValue)
          : nextValue;

      return { key, value: resolvedValue };
    });
  };

  function clearDraft(nextValue: T = fallback) {
    removeDraft(key);
    setDraft({ key, value: nextValue });
  }

  return {
    value,
    setValue,
    clearDraft,
  };
}
