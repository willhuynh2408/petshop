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

/** Vietnam time, formatted by hand so server and browser always agree. */
const vn = (d: Date) => new Date(d.getTime() + 7 * 3600_000).toISOString();
export const day = (d: Date) => vn(d).slice(0, 10).split("-").reverse().join("/");
export const when = (d: Date) => `${vn(d).slice(11, 16)}, ${day(d)}`;

/** Reads 185000, 185.000, 185,000 or 185.000 ₫. Anything else is NaN, so 1.5 never becomes 15. */
export function wholeNumber(s: string) {
  const t = s.replace(/[\s₫]/g, "");
  return /^\d+$/.test(t) || /^\d{1,3}([.,]\d{3})+$/.test(t) ? Number(t.replace(/[.,]/g, "")) : NaN;
}
