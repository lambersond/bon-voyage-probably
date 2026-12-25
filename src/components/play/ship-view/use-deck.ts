import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { prefersReducedMotion } from '@/utils/reduced-motion'
import type { DeckScene } from '@/game/deck/deck-scene'
import type { GameSession } from '@/game/session'
import type { Walker } from '@/game/walker'

/** Where the talk box sits under the picture: "upright" in globals.css. */
const UNDER = '(width < 564px), (width < 900px) and (height > 500px)'

/** Loads Phaser and runs it inside `hostRef` while the component is there. */
export const useDeck = (
  session: GameSession,
  walker: Walker,
  picked: string | undefined,
  onReady: () => void,
) => {
  const hostRef = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const ready = useEffectEvent(onReady)
  const pickedNow = useEffectEvent(() => picked)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let canceled = false
    const under = matchMedia(UNDER)
    let deck: { scene: DeckScene; destroy: () => void } | undefined
    const box = document.createElement('div')
    host.append(box)
    const fail = () => {
      if (!canceled) setFailed(true)
    }
    import('@/game/deck/deck-scene')
      .then(({ mountDeck }) => {
        if (canceled) return
        deck = mountDeck(box, {
          session,
          walker,
          reducedMotion: prefersReducedMotion,
          covered: () =>
            session.getState().dialogue !== undefined && !under.matches,
          picked: () => pickedNow(),
          onReady: () => {
            if (!canceled) ready()
          },
          onError: fail,
        })
        if (process.env.NEXT_PUBLIC_E2E === '1') {
          const { scene } = deck
          globalThis.__game = {
            ...globalThis.__game!,
            view: () => scene.probe(),
          }
        }
      })
      .catch(fail)
    return () => {
      canceled = true
      deck?.destroy()
      box.remove()
    }
  }, [session, walker, attempt])

  const retry = () => {
    setFailed(false)
    setAttempt(n => n + 1)
  }

  return { hostRef, failed, retry }
}
