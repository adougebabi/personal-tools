import { useEffect, useMemo, useState } from "react";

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
  const [value, setValue] = useState<T>(() => readDraft(key, fallback));
  const storageKey = useMemo(() => getStorageKey(key), [key]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    }, WRITE_DELAY_MS);

    return () => window.clearTimeout(timeout);
  }, [storageKey, value]);

  function clearDraft(nextValue: T = fallback) {
    removeDraft(key);
    setValue(nextValue);
  }

  return {
    value,
    setValue,
    clearDraft,
  };
}
