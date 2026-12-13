import type { PipValue } from "./types";

/** `2/4` e `4/2` são a mesma pedra; a forma canônica é o menor valor primeiro. */
export function normalizePips(a: PipValue, b: PipValue): [PipValue, PipValue] {
  return a <= b ? [a, b] : [b, a];
}

export function tileKey(a: PipValue, b: PipValue): string {
  return normalizePips(a, b).join("/");
}
