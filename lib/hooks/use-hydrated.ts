import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** False during SSR and hydration, true after: for client-only state such as localStorage. */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false)
}
