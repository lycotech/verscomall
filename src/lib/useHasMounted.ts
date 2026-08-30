import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** True only after client-side hydration; avoids SSR/CSR mismatches for client-only state (e.g. persisted stores). */
export function useHasMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
