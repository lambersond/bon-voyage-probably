import { EXPERT, playDay, type Script, type Style } from '../bot'
import { Player } from '../player'
import { textProblems } from '../text-problems'
import { createGame, type GameState, type PropKind } from '@/core'
import type { Plan } from './types'

const SEEDS = 120

/** Does not care for goals, and leaves the life jacket where it is. */
export const LAZY: Style = { ...EXPERT, goals: false, jacket: false }

export const always = () => true

export const clockOf = (p: Player) => p.state.clock

/** Targets of an errand: props of a kind, in one kind of room if given. */
export const propsOf = (kind: PropKind, room?: string) => (p: Player) =>
  p.props(kind, room)

export const DIVE: Script = {
  errands: [{ when: always, targets: propsOf('stage'), label: 'Stage dive' }],
}

/** Tries seeds until a plan does what it should. Checks all text on the way. */
export function reach([style, script]: Plan, isHit: (p: Player) => boolean) {
  for (let i = 0; i < SEEDS; i++) {
    const p = new Player(createGame(`reach-${i}`))
    const problems: string[] = []
    p.onStep = (_: GameState, __, after) => {
      problems.push(...textProblems(after))
    }
    playDay(p, style, i + 1, script)
    if (problems.length > 0) throw new Error(problems.join('\n'))
    if (isHit(p)) return true
  }
  return false
}
