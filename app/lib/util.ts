import { useSyncExternalStore } from "react";

const money = new Intl.NumberFormat("vi-VN");
export const vnd = (n: number) => `${money.format(n)} ₫`;

/** Lowercase without diacritics, so "banh chay" finds "Bánh chạy". */
export const plain = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").trim();

const never = () => () => {};
/** False in prerendered HTML and on first paint, true afterwards. */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A value kept in localStorage and shared by every component that reads it. */
export function createStore<T>(key: string, initial: T, valid: (v: unknown) => v is T) {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();
  const read = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(key) ?? "null");
      value = valid(raw) ? raw : initial;
    } catch {
      value = initial;
    }
    loaded = true;
  };
  const emit = () => listeners.forEach((l) => l());
  const get = () => {
    if (!loaded) read();
    return value;
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === key) {
      read();
      emit();
    }
  };
  const subscribe = (l: () => void) => {
    if (!listeners.size) window.addEventListener("storage", onStorage);
    listeners.add(l);
    return () => {
      listeners.delete(l);
      if (!listeners.size) window.removeEventListener("storage", onStorage);
    };
  };
  /** Returns false when the browser refused to keep the value. */
  const set = (next: T) => {
    value = next;
    loaded = true;
    emit();
    try {
      localStorage.setItem(key, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  };
  const use = () => useSyncExternalStore(subscribe, get, () => initial);
  return { get, set, use };
}

/** Sends a form. Throws unless the server confirms it. */
export async function send(endpoint: string | null, data: Record<string, unknown>) {
  if (!endpoint) throw new Error("not-configured");
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("rejected");
}