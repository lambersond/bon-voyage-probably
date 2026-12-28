import { isCodeRed } from '../code-red'
import { ahead, removeProps, take, toast, type SceneFn } from '../context'
import { busy, leave, offers } from './offers'
import { prose } from './prose'
import { rest } from './rest'

export const openDeckScenes: Record<string, SceneFn> = {
  pool: c => ({
    pages: [
      isCodeRed(c.s.outbreak)
        ? 'The pool. The sign warning about the stomach bug is floating in it.'
        : "The pool. It's the only water around here that you're supposed to be in.",
    ],
    choices: [
      ...offers(c, 'pool'),
      {
        label: 'Go for a swim',
        hint: 'Restful. You can swim wherever you like. So can the germs',
        disabled: busy(c),
        run: q => {
          q.s.player = { ...q.s.player, ...ahead(q) }
        },
      },
      rest(c, 'poolside', 'Sit on the edge', 'Restful. Only your feet get wet'),
      leave('Stay dry'),
    ],
  }),

  lifeRing: c => ({
    pages: [prose(c, 'lifeRing', c.s.player.x)],
    choices: [
      rest(
        c,
        'railing',
        'Lean on the railing',
        'Restful. The life ring is mostly for decoration',
      ),
      leave(),
    ],
  }),

  deckChair: c => ({
    pages: ['A deck chair, miraculously free.'],
    choices: [
      ...offers(c, 'deckChair'),
      rest(c, 'deckChair', 'Lie down', 'Restful, for as long as you like'),
      leave('Keep moving'),
    ],
  }),

  iceChunk: (c, arg) => ({
    pages: ['A piece of the iceberg. It came aboard without a ticket.'],
    choices: [
      {
        label: 'Pocket it',
        hint: 'A bartender would know what to do with it',
        run: q => {
          removeProps(q, p => p.id === arg)
          take(q, 'ice')
          toast(
            q,
            'You now have an iceberg in your pocket. Your leg has gone numb.',
          )
        },
      },
      leave(isCodeRed(c.s.outbreak) ? 'Touch nothing' : 'Leave it'),
    ],
  }),
}
