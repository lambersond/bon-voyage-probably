import { DeckMap } from '../deck-map'
import { GoalList } from '../goal-list'
import { PauseMenu } from '../pause-menu'
import { Modal } from '@/components/common/modal'
import { Help } from '@/components/help'
import { canBeRanked, type GameSession } from '@/game/session'
import type { PanelName } from './types'
import type { GameState } from '@/core'

/** The panel that lies over the game, if one is open. */
export function GamePanel({
  panel,
  session,
  state,
  brisk,
  onBrisk,
  onHelp,
  onClose,
  onLeave,
  onAbandon,
}: Readonly<{
  panel: PanelName
  session: GameSession
  state: GameState
  brisk: boolean
  onBrisk: (brisk: boolean) => void
  onHelp: () => void
  onClose: () => void
  onLeave: () => void
  onAbandon: () => void
}>) {
  switch (panel) {
    case 'pause': {
      return (
        <Modal title='Menu' onClose={onClose}>
          <PauseMenu
            brisk={brisk}
            unranked={!canBeRanked(session.info)}
            onBrisk={onBrisk}
            onResume={onClose}
            onHelp={onHelp}
            onLeave={onLeave}
            onAbandon={onAbandon}
          />
        </Modal>
      )
    }
    case 'help': {
      return (
        <Modal title='How to play' onClose={onClose}>
          <Help />
        </Modal>
      )
    }
    case 'goals': {
      return (
        <Modal title='Your list for today' onClose={onClose}>
          <GoalList goals={state.goals} clock={state.clock} onPaper />
        </Modal>
      )
    }
    case 'map': {
      return (
        <Modal title={state.ship.name} onClose={onClose} wide>
          <DeckMap state={state} visited={session.visited} />
        </Modal>
      )
    }
  }
}
