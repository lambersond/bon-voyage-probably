import { harm, stat } from '../body'
import { isCodeRed } from '../code-red'
import { NOTICE_BOARD } from '../constants'
import { flag, moodOf, narrate, type Ctx, type SceneFn } from '../context'
import { ERRANDS, favorsOf, isDone, noticeOf, noticesFrom } from '../favors'
import { leave, offers, withLeave } from './offers'
import { rest } from './rest'

function notices(c: Ctx): string[] {
  const m = moodOf(c)
  const favors = favorsOf(c.s).filter(favor => !isDone(favor))
  const out = [
    'TODAY: Everything is on. Bring this notice and any witnesses.',
    ...favors.flatMap(favor => noticeOf(favor) ?? []),
    ...noticesFrom(c.s, 'above').map(({ id }) => ERRANDS[id]!.notice),
    flag(c, 'reviewed')
      ? 'THE LAUNDRY, DECK 14: Now with one review. It has been ironed.'
      : 'REVIEWS WANTED: The laundry, deck 14. Reviews so far: none. It does not have to be a good one.',
  ]
  if (isCodeRed(m.outbreak)) {
    out.push('CODE RED. Wash with SOAP. The gel is there to cheer you up.')
  }
  if (m.due('rogueWave')) {
    out.push('SEA STATE: Mostly flat, then one that is not. Stay off deck.')
  }
  if (m.due('iceberg')) {
    out.push('ICE has been reported. Do you know where to muster? Do you?')
  }
  if (m.due('powerLoss')) out.push('We are testing the fuses today. By hand.')
  if (m.due('dodgyShrimp')) out.push('LUNCH: Shrimp. All of it. It must go.')
  if (m.due('zombies')) {
    out.push('GUEST SURVEY: Someone ticked "good." We are looking into it.')
  }
  if (out.length < 3) out.push('LOST: one deck plan. Owner is also lost.')
  return out
}

export const publicRoomScenes: Record<string, SceneFn> = {
  stage: c => ({
    pages: ['The stage. It is one step up. People have been hurt by less.'],
    choices: [
      ...offers(c, 'stage'),
      leave('Stay on the floor'),
      // Never first: an answer given too fast must not be fatal.
      {
        label: 'Stage dive',
        hint: 'The crowd is three people and a mop. This will hurt',
        run: q => {
          harm(q, 35, 'injury')
          stat(q, 'suspicion', 5)
          narrate(q, 'You fly, in a sense. The mop moves aside.')
        },
      },
    ],
  }),

  /** arg is the id of the chair. It may be the one the player stands on. */
  seat: (c, arg) => ({
    pages: ['There is a free seat. It has a clear view of the exit.'],
    choices: [
      ...offers(c, 'chair'),
      rest(
        c,
        'chair',
        'Just sit',
        'Restful, for as long as you like',
        c.s.ship.props.find(p => p.id === arg),
      ),
      leave('Stay standing'),
    ],
  }),

  table: c => ({
    pages: ['There is a free seat at this table. It has been saved for you.'],
    choices: [...offers(c, 'table'), leave('Stay standing')],
  }),

  noticeBoard: c => ({
    speaker: NOTICE_BOARD,
    pages: notices(c),
    choices: withLeave(offers(c, 'noticeBoard'), 'Stop reading'),
  }),
}
