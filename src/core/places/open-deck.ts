import { stat } from '../body'
import { isCodeRed } from '../code-red'
import { flag, removeProps, setFlag, toast, type SceneFn } from '../context'
import { pass } from '../minute'
import { timeAt } from '../time'
import { busy, leave, offers, withLeave } from './offers'
import { prose } from './prose'

export const openDeckScenes: Record<string, SceneFn> = {
  pool: c => ({
    pages: [
      isCodeRed(c.s.outbreak)
        ? 'The pool. There is a sign about the bug. It has been splashed.'
        : 'The pool. It is the only water here you are meant to be in.',
    ],
    choices: [...offers(c, 'pool'), leave('Stay dry')],
  }),

  railing: c => ({
    pages: [
      c.s.clock > timeAt(19)
        ? 'The sea at night. It is still there. You checked.'
        : 'The sea. It goes all the way down, they say.',
    ],
    choices: [...offers(c, 'railing'), leave('Step back')],
  }),

  lifeRing: c => ({
    pages: [prose(c, 'lifeRing', c.s.player.x)],
    choices: withLeave(offers(c, 'lifeRing')),
  }),

  deckChair: c => ({
    pages: [
      flag(c, 'rival')
        ? 'A deck chair with a towel on it. The towel has a lawyer.'
        : 'A deck chair, miraculously free.',
    ],
    choices: [
      ...offers(c, 'deckChair'),
      {
        label: 'Sit for a moment',
        hint: '10 minutes',
        disabled: busy(c),
        run: q => {
          pass(q, 10)
          stat(q, 'health', 2)
          toast(q, 'You are relaxing. You check. Yes, still relaxing.')
        },
      },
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
