import { stat } from '../body'
import {
  carries,
  chance,
  flag,
  narrate,
  open,
  setFlag,
  type Ctx,
  type SceneFn,
} from '../context'
import { deckAt, isBelow, tileAt } from '../grid'
import { passUnseen, watchAt } from '../minute'
import { climb } from '../zombies'
import type { Stairs } from '../types'

/** They come once the crew has noticed the player so many times. */
const CLIPBOARD = 24
const MOP = 12

/** Somebody comes by, once, for whoever is still a stranger down there. */
export function countCrew(c: Ctx) {
  const { player, ship } = c.s
  if (flag(c, 'gathered') < CLIPBOARD || flag(c, 'counted')) return
  if (c.y.urgent || !isBelow(ship, player)) return
  if (watchAt(c.s, player).every === 0) return
  setFlag(c, 'counted')
  open(c, 'clipboard')
}

/** The stairs up from where the player is. Nobody mentions the lift. */
function wayUp({ s }: Ctx): Stairs {
  const { player, ship } = s
  const here = deckAt(ship, player)
  return ship.stairs.find(
    ({ x, y, to }) =>
      deckAt(ship, { y }) === here &&
      to.y < here.y &&
      tileAt(ship, x, y) !== 'lift',
  )!
}

export const clipboardScenes: Record<string, SceneFn> = {
  clipboard: c => ({
    pages: [
      'Footsteps. An officer with a clipboard is counting the crew, one corridor at a time.',
      "The officer counts everything, even the pipes. You're next, and you're not on the list.",
    ],
    choices: [
      {
        label: 'Stand with the pipes',
        hint: "10 minutes, and safe. Stand up straight and don't drip",
        run: q => {
          passUnseen(q, 10)
          narrate(
            q,
            '"Pipe. Pipe. Pipe. New pipe," says the officer, and walks on.',
          )
        },
      },
      {
        label: 'Pick up a mop',
        hint: carries(c, 'overalls')
          ? "It goes with your jumpsuit. It'll work"
          : `Half the time it works. If not, +${MOP} suspicion`,
        run: q => {
          const isCrew = carries(q, 'overalls') || chance(q, 50)
          if (!isCrew) stat(q, 'suspicion', MOP)
          narrate(
            q,
            isCrew
              ? 'The officer walks right past you. Nobody ever asks a person with a mop anything.'
              : '"That\'s a broom," says the officer.',
          )
        },
      },
      {
        label: "Say you're lost",
        hint: '5 minutes, +5 suspicion. They show you the stairs up',
        run: q => {
          const { x, y } = wayUp(q)
          climb(q, { x, y: y + 1 })
          passUnseen(q, 5)
          stat(q, 'suspicion', 5)
          narrate(
            q,
            'The officer walks you to the stairs. It takes a while. The officer is lost, too.',
          )
        },
      },
    ],
  }),
}
