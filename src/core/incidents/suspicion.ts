import { stat } from '../body'
import { GUEST_RELATIONS, TWO_OF_THE_CREW } from '../constants'
import {
  carries,
  flag,
  narrate,
  npcName,
  say,
  setFlag,
  shortName,
  type Ctx,
  type SceneFn,
} from '../context'
import { die } from '../endings'
import { pass } from '../minute'
import { isZombie } from '../undead'

/** Whether the rival can put in a word. A zombie only has the one. */
const canVouch = (c: Ctx) =>
  flag(c, 'ally') > 0 &&
  !flag(c, 'vouched') &&
  !c.s.ship.npcs.some(npc => npc.id === 'rival' && isZombie(npc))

/** Scenes that suspicion opens by itself. They are not drawn for the day. */
export const suspicionScenes: Record<string, SceneFn> = {
  file: c => ({
    speaker: GUEST_RELATIONS,
    pages: [
      'We have a file on you. It has its own chair now.',
      'If it gets any bigger, someone will show you the laundry.',
      'Guests who see the laundry tend to check out early. So, behave.',
    ],
    choices: [
      {
        label: 'Apologize and fill in a form',
        hint: '20 minutes. Suspicion goes down',
        disabled: c.y.urgent !== undefined,
        run: q => {
          pass(q, 20)
          stat(q, 'suspicion', -20)
        },
      },
      {
        label: 'Ask what is in the laundry',
        hint: 'They will not like it',
        run: q => {
          stat(q, 'suspicion', 5)
          say(q, GUEST_RELATIONS, 'Laundry.')
        },
      },
    ],
  }),

  laundry: c => {
    const price = flag(c, 'bribed') ? 150 : 75
    return {
      speaker: TWO_OF_THE_CREW,
      pages: [
        'Two crew are beside you. They are smiling with the wrong muscles.',
        'Would you like to see the laundry? It is quite far down.',
      ],
      choices: [
        {
          label: `Find $${price} in your pocket`,
          hint: 'The file gets lost for a while',
          disabled: c.s.stats.money < price,
          run: q => {
            stat(q, 'money', -price)
            setFlag(q, 'bribed')
            stat(q, 'suspicion', -45)
            say(q, TWO_OF_THE_CREW, 'Wrong guest. Sorry. Lovely shoes.')
          },
        },
        {
          label: 'Shout for witnesses',
          hint: flag(c, 'shouted')
            ? 'You have done this once. They have closed the doors'
            : 'Works once. You will lose half an hour to forms',
          disabled: flag(c, 'shouted') > 0,
          run: q => {
            setFlag(q, 'shouted')
            stat(q, 'suspicion', -35)
            pass(q, 30)
            narrate(q, 'Heads turn. The two crew remember a different job.')
          },
        },
        ...(carries(c, 'names') && !flag(c, 'played')
          ? [
              {
                label: 'Mention the list of names',
                hint: 'You did take a copy',
                run: (q: Ctx) => {
                  setFlag(q, 'played')
                  stat(q, 'suspicion', -60)
                  say(
                    q,
                    TWO_OF_THE_CREW,
                    'What list? Ah. That list. Have a pleasant evening.',
                  )
                },
              },
            ]
          : []),
        ...(canVouch(c)
          ? [
              {
                label: `Use ${shortName(c, 'rival')}'s name`,
                hint: 'A friend with nine chairs is a friend indeed',
                run: (q: Ctx) => {
                  setFlag(q, 'vouched')
                  stat(q, 'suspicion', -50)
                  say(
                    q,
                    npcName(q, 'rival'),
                    'They are with ME. Put that sack away.',
                  )
                },
              },
            ]
          : []),
        // Never first: an answer given too fast must not be fatal.
        {
          label: 'Follow them to the laundry',
          hint: 'Nobody has ever reviewed the laundry',
          run: q => {
            setFlag(q, 'laundry')
            die(q, 'murderedByCrew')
          },
        },
      ],
    }
  },
}
