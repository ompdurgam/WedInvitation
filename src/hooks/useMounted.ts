import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** true only in the browser, after hydration. Use it to gate output that differs between server and client. */
export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
