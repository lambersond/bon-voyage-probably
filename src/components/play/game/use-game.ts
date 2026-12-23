import { useSyncExternalStore } from 'react'
import type { GameState } from '@/core'
import type { GameSession } from '@/game/session'

export const useGame = (session: GameSession): GameState =>
  useSyncExternalStore(session.subscribe, session.getState, session.getState)
