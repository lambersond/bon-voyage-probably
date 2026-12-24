import { useCallback, useSyncExternalStore } from 'react'

/** Whether a media query matches. False on the server. */
export const useMedia = (query: string) =>
  useSyncExternalStore(
    useCallback(
      listener => {
        const media = matchMedia(query)
        media.addEventListener('change', listener)
        return () => media.removeEventListener('change', listener)
      },
      [query],
    ),
    () => matchMedia(query).matches,
    () => false,
  )
