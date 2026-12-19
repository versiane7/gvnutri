import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * Valor calculado só no navegador (data, ano…). No pré-render devolve
 * `fallback` — ler a hora durante o pré-render quebra o build com
 * Cache Components.
 */
export function useClientValue<T, F = null>(read: () => T, fallback: F): T | F {
  return useSyncExternalStore<T | F>(noop, read, () => fallback);
}
