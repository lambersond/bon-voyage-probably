import { BagList } from '../bag'
import { DeckMap } from '../deck-map'
import { GoalList } from '../goal-list'
import { PauseMenu, type Walking } from '../pause-menu'
import { standingOf } from './utils'
import { Modal } from '@/components/common/modal'
import { Help, HealthGuide } from '@/components/help'
import { favorViews, wayHome, type GameState } from '@/core'
import { destination } from '@/game/deck/guide'
import type { PanelName } from './types'
import type { GameSession } from '@/game/session'

/** The panel that lies over the game, if one is open. */
export function GamePanel({
  panel,
  session,
  state,
  walking,
  picked,
  onPick,
  onOpen,
  onClose,
  onLeave,
  onAbandon,
}: Readonly<{
  panel: PanelName
  session: GameSession
  state: GameState
  walking: Walking
  picked?: string
  onPick: (id: string) => void
  onOpen: (panel: PanelName) => void
  onClose: () => void
  onLeave: () => void
  onAbandon: () => void
}>) {
  switch (panel) {
    case 'pause': {
      return (
        <Modal title='Menu' onClose={onClose}>
          <PauseMenu
            walking={walking}
            standing={standingOf(session.info)}
            onResume={onClose}
            onHelp={() => onOpen('help')}
            onHealth={() => onOpen('health')}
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
    case 'health': {
      return (
        <Modal title='How to stay healthy' onClose={onClose}>
          <HealthGuide />
        </Modal>
      )
    }
    case 'goals': {
      return (
        <Modal title='Your list for today' onClose={onClose}>
          <GoalList
            goals={state.goals}
            favors={favorViews(state)}
            home={wayHome(state, picked)}
            clock={state.clock}
            picked={picked}
            onPick={onPick}
            onPaper
          />
        </Modal>
      )
    }
    case 'bag': {
      return (
        <Modal title='Your bag' onClose={onClose}>
          <BagList state={state} />
        </Modal>
      )
    }
    case 'map': {
      return (
        <Modal title={state.ship.name} onClose={onClose} wide scrolls>
          <DeckMap
            state={state}
            target={destination(state, picked)}
            visited={session.visited}
          />
        </Modal>
      )
    }
  }
}
