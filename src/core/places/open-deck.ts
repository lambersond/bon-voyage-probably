import { isCodeRed } from '../code-red'
import { flag, removeProps, setFlag, toast, type SceneFn } from '../context'
import { leave, offers } from './offers'
import { prose } from './prose'
import { rest } from './rest'

export const openDeckScenes: Record<string, SceneFn> = {
  pool: c => ({
    pages: [
      isCodeRed(c.s.outbreak)
        ? 'The pool. There is a sign about the bug. It has been splashed.'
        : 'The pool. It is the only water here you are meant to be in.',
    ],
    choices: [
      ...offers(c, 'pool'),
      rest(c, 'swim', 'Go for a swim', 'Restful. Germs can swim, too'),
      rest(c, 'poolside', 'Sit on the edge', 'Restful. Only the feet get wet'),
      leave('Stay dry'),
    ],
  }),

  lifeRing: c => ({
    pages: [prose(c, 'lifeRing', c.s.player.x)],
    choices: [
      rest(c, 'railing', 'Lean on the railing', 'Restful. Mind the ring'),
      leave(),
    ],
  }),

  deckChair: c => ({
    pages: [
      flag(c, 'rival')
        ? 'A deck chair with a towel on it. The towel has a lawyer.'
        : 'A deck chair, miraculously free.',
    ],
    choices: [
      ...offers(c, 'deckChair'),
      rest(c, 'deckChair', 'Lie down', 'Restful, for as long as you like'),
      leave('Keep moving'),
    ],
  }),

  iceChunk: (c, arg) => ({
    pages: ['A piece of the iceberg. It is older than fees.'],
    choices: [
      {
        label: 'Pocket it',
        hint: 'A bartender would know what to do',
        run: q => {
          removeProps(q, p => p.id === arg)
          setFlag(q, 'ice')
          toast(q, 'Your leg is now very cold and slightly historic.')
        },
      },
      leave(isCodeRed(c.s.outbreak) ? 'Touch nothing' : 'Leave it'),
    ],
  }),
}
