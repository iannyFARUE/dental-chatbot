import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Reads a browser-only value (timezone, platform) without a hydration mismatch.
 * Returns null on the server. getValue must return a primitive.
 */
export function useClientValue<T extends string | number | boolean>(getValue: () => T): T | null {
  return useSyncExternalStore<T | null>(subscribe, getValue, () => null);
}
