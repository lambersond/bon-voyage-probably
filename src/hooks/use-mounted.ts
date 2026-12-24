import { useSyncExternalStore } from 'react'

const unsubscribe = () => {}
const subscribe = () => unsubscribe

/** False on the server and during hydration, then true. */
export const useMounted = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
