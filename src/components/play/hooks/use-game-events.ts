import { useEffect, useEffectEvent } from 'react'
import type { GameEvent } from '@/core'
import type { GameSession } from '@/game/session'

/** Calls the handler for every event of the voyage. */
export const useGameEvents = (
  session: GameSession,
  handler: (event: GameEvent) => void,
) => {
  const onEvent = useEffectEvent(handler)
  useEffect(() => session.onEvent(event => onEvent(event)), [session])
}
