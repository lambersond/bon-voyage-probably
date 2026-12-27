import { PINS } from '@/core/content/lock-text'
import { doorsTo } from '@/core/grid'
import type { GameState } from '@/core'

/** What moves the pin that a page describes, if it describes one. */
export const answerTo = (page: string) =>
  PINS.find(({ clues }) => clues.some(clue => page.endsWith(clue)))?.answer

/** The doors that nobody would open to somebody without a fork. */
export function lockedDoors({ ship }: GameState) {
  const { npcs, rooms, width } = ship
  return rooms
    .filter(
      ({ id, kind, locked }) =>
        locked && !(kind === 'cabin' && npcs.some(n => n.roomId === id)),
    )
    .flatMap(({ id }) => doorsTo(ship, id))
    .map(at => ({ x: at % width, y: Math.floor(at / width) }))
}
