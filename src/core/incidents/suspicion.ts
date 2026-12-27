import { stat } from '../body'
import {
  CREW_ROOMS,
  GUEST_RELATIONS,
  LAST_GUEST_DECK,
  TWO_OF_THE_CREW,
} from '../constants'
import {
  carries,
  flag,
  hereKind,
  narrate,
  npcName,
  say,
  setFlag,
  shortName,
  take,
  unlock,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { die } from '../endings'
import { isBelow } from '../grid'
import { pass } from '../minute'
import { isZombie } from '../undead'
import { climb } from '../zombies'
import { walkUp } from './walk-up'

const INVITATION = 'Would you like to see the laundry?'

/** Below 50, midnight is safe, wherever the guest is by then. */
const SAFE = 49
/** Two of the crew come at 100. Whoever they let go is safe that night. */
const SETTLED = SAFE - 100

/** What they say instead, once somebody has taught them how to ask. */
const LESSONS: Record<string, string> = {
  cookies: `${INVITATION} There are cookies. We did not know that.`,
  please: 'Would you like to see the laundry, PLEASE? We have practiced.',
  noSack: `${INVITATION} Look: no sack. We have left it at home.`,
}

/** Whether the rival can put in a word. A zombie only has the one. */
const canVouch = (c: Ctx) =>
  flag(c, 'ally') > 0 &&
  !flag(c, 'vouched') &&
  !c.s.ship.npcs.some(npc => npc.id === 'rival' && isZombie(npc))

const isCaughtBelow = ({ s }: Ctx) => isBelow(s.ship, s.player)

/** They let the guest go, but not to go on from here. */
function letGo(c: Ctx, speaker: string, text: string) {
  const escort = `They walk you up to deck ${LAST_GUEST_DECK}, one on each side. Nobody speaks.`
  say(c, speaker, text, ...(isCaughtBelow(c) ? [escort] : []))
  walkUp(c)
}

/** How two of the crew put it. */
function invitation(c: Ctx) {
  if (hereKind(c) === 'laundry') {
    return `${INVITATION} Oh. You are in it. Would you like to see it again?`
  }
  const lesson = Object.keys(LESSONS).find(name => flag(c, name))
  if (lesson) return LESSONS[lesson]!
  return isCaughtBelow(c)
    ? `${INVITATION} You have come most of the way.`
    : `${INVITATION} It is quite far down.`
}

/** Shouting helps up there, where somebody would hear it. */
const shout = (c: Ctx): SceneChoice => ({
  label: 'Shout for witnesses',
  hint: flag(c, 'shouted')
    ? 'You have done this once. They have closed the doors'
    : 'Works once. You will lose half an hour to forms',
  disabled: flag(c, 'shouted') > 0,
  run: q => {
    setFlag(q, 'shouted')
    stat(q, 'suspicion', SETTLED)
    pass(q, 30)
    narrate(q, 'Heads turn. The two crew remember a different job.')
  },
})

/** Down there it is the better excuse. */
const getLost = (c: Ctx): SceneChoice => ({
  label: 'Say that you are lost',
  hint: flag(c, 'strayed')
    ? 'You have said that once. They have drawn you a map'
    : 'Works once. They take you up. It takes half an hour',
  disabled: flag(c, 'strayed') > 0,
  run: q => {
    setFlag(q, 'strayed')
    stat(q, 'suspicion', SETTLED)
    letGo(
      q,
      TWO_OF_THE_CREW,
      'Lost? Why did you not say so? The last one only said NO, all the way.',
    )
    pass(q, 20)
  },
})

/** For whoever has got them to ask nicely. They have never been inside. */
const goAlong: SceneChoice = {
  label: 'Go along, for the cookies',
  hint: 'Works once. 20 minutes. Somebody down there is expecting you',
  run: q => {
    setFlag(q, 'tasted')
    stat(q, 'suspicion', -60)
    const { x, y } = q.s.ship.stairs.at(-1)!
    climb(q, { x, y: y + 1 })
    pass(q, 20)
    narrate(
      q,
      'There are cookies. They take one each. They had never been inside before.',
      'Then they have to go. They leave you the plate, for the rest of the cookies.',
    )
  },
}

/** Scenes that suspicion opens by itself. They are not drawn for the day. */
export const suspicionScenes: Record<string, SceneFn> = {
  file: c => ({
    speaker: GUEST_RELATIONS,
    pages: isCaughtBelow(c)
      ? [
          'We have a file on you. We have carried it down all these stairs.',
          `Guests are not allowed below deck ${LAST_GUEST_DECK}. Neither is the file.`,
          'You are close to the laundry here. Guests who see it check out early.',
        ]
      : [
          'We have a file on you. It has its own chair now.',
          'If it gets any bigger, someone will show you the laundry.',
          'Guests who see the laundry tend to check out early. So, behave.',
        ],
    choices: [
      {
        label: 'Apologize and fill in a form',
        hint: isCaughtBelow(c)
          ? `Half an hour, up on deck ${LAST_GUEST_DECK}. Suspicion goes down`
          : '20 minutes. Suspicion goes down',
        disabled: c.y.urgent !== undefined,
        run: q => {
          // First of all: the rest may take until midnight.
          stat(q, 'suspicion', Math.min(-20, SAFE - q.s.stats.suspicion))
          if (isCaughtBelow(q)) {
            const gift =
              'The form comes with a sticker: HELLO I AM ALLOWED. That way, it was a tour.'
            narrate(
              q,
              `They walk you up to deck ${LAST_GUEST_DECK}. You fill in a form.`,
              `How far down were you? There are boxes for 1 to ${LAST_GUEST_DECK}.`,
              ...(carries(q, 'sticker') ? [] : [gift]),
            )
            take(q, 'sticker')
            unlock(q, r => CREW_ROOMS.has(r.kind))
            walkUp(q)
          }
          pass(q, 20)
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
        invitation(c),
      ],
      choices: [
        ...(flag(c, 'reviewed') && !flag(c, 'seenIt')
          ? [
              {
                label: 'Say that you have seen it',
                hint: 'Works once. There is a review to prove it',
                run: (q: Ctx) => {
                  setFlag(q, 'seenIt')
                  stat(q, 'suspicion', -60)
                  letGo(
                    q,
                    TWO_OF_THE_CREW,
                    'You were there already? Nobody goes twice. There is no rota for twice.',
                  )
                },
              },
            ]
          : []),
        {
          label: `Find $${price} in your pocket`,
          hint: 'The file gets lost for a while',
          disabled: c.s.stats.money < price,
          run: q => {
            stat(q, 'money', -price)
            setFlag(q, 'bribed')
            stat(q, 'suspicion', SETTLED)
            letGo(q, TWO_OF_THE_CREW, 'Wrong guest. Sorry. Lovely shoes.')
          },
        },
        isCaughtBelow(c) ? getLost(c) : shout(c),
        ...(flag(c, 'done:invite') && !flag(c, 'tasted') ? [goAlong] : []),
        ...(carries(c, 'names') && !flag(c, 'played')
          ? [
              {
                label: 'Mention the list of names',
                hint: 'You did take a copy',
                run: (q: Ctx) => {
                  setFlag(q, 'played')
                  stat(q, 'suspicion', -60)
                  letGo(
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
                  stat(q, 'suspicion', SETTLED)
                  letGo(
                    q,
                    npcName(q, 'rival'),
                    'They are with ME. Put those smiles away.',
                  )
                },
              },
            ]
          : []),
        // Never first: an answer given too fast must not be fatal.
        {
          label: 'Follow them to the laundry',
          hint: flag(c, 'reviewed')
            ? 'It has one review. It is yours'
            : 'Nobody has ever reviewed the laundry',
          run: q => {
            setFlag(q, 'laundry')
            die(q, 'murderedByCrew')
          },
        },
      ],
    }
  },
}
