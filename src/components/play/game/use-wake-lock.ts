import { useEffect } from 'react'

/** Keeps the screen on while there is something to watch, but not to press. */
export const useWakeLock = (isNeeded: boolean) => {
  useEffect(() => {
    // Some browsers do not have it, whatever the types say.
    if (!isNeeded || !('wakeLock' in navigator)) return
    let isOver = false
    let lock: WakeLockSentinel | undefined

    const hold = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (isOver) await next.release()
        else lock = next
      } catch {
        // The browser may refuse, for example to save the battery.
      }
    }
    void hold()
    // The browser lets go of it whenever the page is out of sight.
    document.addEventListener('visibilitychange', hold)
    return () => {
      isOver = true
      document.removeEventListener('visibilitychange', hold)
      void lock?.release()
    }
  }, [isNeeded])
}
