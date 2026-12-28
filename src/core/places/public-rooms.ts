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
    'TODAY: Everything is going according to plan. Please do not ask to see the plan.',
    ...favors.flatMap(favor => noticeOf(favor) ?? []),
    ...noticesFrom(c.s, 'above').map(({ id }) => ERRANDS[id]!.notice),
    flag(c, 'reviewed')
      ? 'THE LAUNDRY, DECK 14: Now with one review. It has been ironed.'
      : "REVIEWS WANTED: The laundry, deck 14. Reviews so far: none. It doesn't have to be a good one.",
  ]
  if (isCodeRed(m.outbreak)) {
    out.push(
      'CODE RED. Wash with SOAP. The hand sanitizer is there to cheer you up.',
    )
  }
  if (m.due('rogueWave')) {
    out.push(
      'SEA STATE: Mostly flat, with one very large exception. Stay off the open deck.',
    )
  }
  if (m.due('iceberg')) {
    out.push(
      'ICE has been reported ahead. Do you know the way to the muster station? Now is a good time to learn it.',
    )
  }
  if (m.due('powerLoss'))
    out.push(
      'POWER TEST TODAY: We will turn things off one by one and see who complains.',
    )
  if (m.due('dodgyShrimp'))
    out.push('LUNCH: Shrimp. All of it. It has to go today.')
  if (m.due('zombies')) {
    out.push(
      'GUEST SURVEY: Someone checked "satisfied." We are looking into it.',
    )
  }
  if (out.length < 3) out.push('LOST: one deck plan. Owner is also lost.')
  return out
}

export const publicRoomScenes: Record<string, SceneFn> = {
  stage: c => ({
    pages: ["The stage. It's only one step up. It's the way down that hurts."],
    choices: [
      ...offers(c, 'stage'),
      leave('Stay off the stage'),
      // Never first: an answer given too fast must not be fatal.
      {
        label: 'Stage dive',
        hint: 'The crowd is three people and a mop. This will hurt',
        run: q => {
          harm(q, 35, 'injury')
          stat(q, 'suspicion', 5)
          narrate(
            q,
            'You fly, briefly. The crowd steps aside. So does the mop.',
          )
        },
      },
    ],
  }),

  /** arg is the id of the chair. It may be the one the player stands on. */
  seat: (c, arg) => ({
    pages: ["There's a free seat. It has a great view of the exit."],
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
    pages: [
      "There's an empty seat at this table. It's reserved for you. They spelled your name wrong.",
    ],
    choices: [...offers(c, 'table'), leave('Stay standing')],
  }),

  noticeBoard: c => ({
    speaker: NOTICE_BOARD,
    pages: notices(c),
    choices: withLeave(offers(c, 'noticeBoard'), 'Stop reading'),
  }),
}
