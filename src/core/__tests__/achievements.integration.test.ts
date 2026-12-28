/** @jest-environment node */
import { errandsOf, isOver } from '../favors'
import { ACHIEVEMENTS, goalPlace, type GameState } from '@/core'
import { PROP_TEXT } from '@/core/content'
import { sysOf } from '@/core/context'
import { EXPERT, HERMIT, playDay } from '@/test-utils/bot'
import { lockedDoors } from '@/test-utils/pick-lock'
import {
  clockOf,
  DIVE,
  LAZY,
  propsOf,
  reach,
  type Plan,
} from '@/test-utils/plans'
import { awake, sneakUpOn, type Player } from '@/test-utils/player'

const washes = (p: Player) =>
  p.events.filter(e => e.t === 'toast' && PROP_TEXT.washed!.includes(e.text))
    .length

const FEATS: Record<string, Plan> = {
  survivor: [EXPERT, {}],
  refundDenied: [LAZY, DIVE],
  activities: [EXPERT, {}],
  overbooked: [EXPERT, {}],
  soap: [
    EXPERT,
    {
      errands: [
        {
          when: p => washes(p) < 5,
          targets: propsOf('sink'),
          label: 'Wash your hands',
        },
      ],
    },
  ],
  moist: [{ ...HERMIT, thirsty: 62 }, {}],
  muster: [EXPERT, {}],
  sniff: [EXPERT, {}],
  mingler: [EXPERT, {}],
  model: [
    EXPERT,
    {
      errands: [
        {
          when: p => p.state.stats.suspicion > 0 && p.state.stats.money > 60,
          targets: p => p.npc('steward'),
          label: 'Leave a tip',
        },
      ],
    },
  ],
  broke: [
    EXPERT,
    {
      errands: [
        {
          when: p => clockOf(p) > 1000 && p.state.stats.money >= 4,
          targets: propsOf('barCounter'),
          label: 'Buy water',
        },
      ],
    },
  ],
  eventful: [EXPERT, {}],
  rocks: [
    EXPERT,
    {
      prefer: ['Fill your pockets', 'Hand over the iceberg'],
      errands: [
        {
          when: p =>
            p.events.some(
              e =>
                e.t === 'toast' &&
                e.text.startsWith('Your pockets are full of iceberg'),
            ) && !p.earned('rocks'),
          targets: propsOf('barCounter'),
          label: 'Hand over the iceberg',
        },
      ],
    },
  ],
  frontRow: [
    { ...EXPERT, bedtime: 1340 },
    { prefer: ['Stay out here', 'Hold on'] },
  ],
  botanist: [EXPERT, { prefer: ['Use that potted plant'] }],
  chairs: [
    EXPERT,
    {
      errands: [
        {
          when: p =>
            p.events.some(e => e.t === 'incident' && e.id === 'iceberg') &&
            !p.earned('chairs'),
          targets: p => p.npc('chairman'),
          label: 'Help move a chair',
        },
      ],
    },
  ],
  towels: [
    EXPERT,
    {
      errands: [
        {
          when: p => !p.earned('towels'),
          targets: propsOf('towelAnimal'),
          label: 'Leave it $5',
        },
      ],
    },
  ],
  helm: [
    EXPERT,
    {
      errands: [
        {
          when: p => !p.events.some(e => e.t === 'shake'),
          targets: propsOf('helm'),
          label: 'Give it a little turn',
        },
      ],
    },
  ],
  witness: [EXPERT, { prefer: ['Read the list'] }],
  killjoy: [EXPERT, {}],
  intern: [{ ...EXPERT, helps: true }, {}],
  inspection: [{ ...EXPERT, helps: true }, {}],
  retail: [EXPERT, { prefer: ['Hold still'] }],
  review: [
    EXPERT,
    {
      prefer: ['Five stars'],
      errands: [
        {
          when: p => !p.earned('review'),
          targets: p => p.npc('launderer'),
          label: 'Write a review',
        },
      ],
    },
  ],
  employee: [{ ...EXPERT, helps: true, dares: true }, {}],
  fork: [
    EXPERT,
    {
      errands: [
        {
          when: ({ state }) => !state.bag.includes('fork') && hasLocks(state),
          targets: propsOf('buffetCounter'),
          label: 'Pocket a bent fork',
        },
        {
          when: ({ state }) => hasLocks(state),
          targets: ({ state }) => lockedDoors(state),
          label: 'Pick the lock',
        },
      ],
    },
  ],
  clean: [
    { ...EXPERT, goals: false, dares: true },
    {
      prefer: ['Go along, for the cookies', "Ask what's in the laundry"],
      errands: [
        {
          when: p => isAsking(p.state),
          targets: p => [goalPlace(p.state, 'invite')!],
        },
        {
          when: p => isInvited(p.state) && clockOf(p) < 1250,
          targets: p => p.npc('storekeeper'),
        },
      ],
    },
  ],
}

const hasLocks = (s: GameState) =>
  (sysOf(s).flags.opened ?? 0) < 3 && lockedDoors(s).length > 0

const isAsking = (s: GameState) =>
  errandsOf(s).some(e => e.id === 'invite' && !isOver(e))

/** Whoever waits for two of the crew, now that they know how to ask. */
const isInvited = (s: GameState) => {
  const { flags } = sysOf(s)
  return flags['done:invite'] !== undefined && !flags.tasted
}

/** Reaches into three pockets, and then has a day like any other. */
function rob(seed: string): Player {
  const p = awake(seed)
  for (const id of ['mate', 'steward', 'bartender']) {
    sneakUpOn(p, id)
    p.act({ t: 'interact' })
    p.answer(labels => labels.indexOf('Reach into their pocket'))
    while (p.state.dialogue) p.answer((_, open) => open.at(-1)!)
  }
  playDay(p, EXPERT, 1)
  return p
}

describe('achievements', () => {
  it('has a plan for each one', () => {
    const planned = [...Object.keys(FEATS), 'pockets'].toSorted()
    expect(planned).toEqual(ACHIEVEMENTS.map(a => a.id).toSorted())
  })

  it('can earn pockets', () => {
    const seeds = Array.from({ length: 20 }, (_, n) => `rob-${n}`)
    expect(seeds.some(seed => rob(seed).earned('pockets'))).toBe(true)
  })

  it.each(Object.entries(FEATS))('can earn %s', (id, plan) => {
    expect(reach(plan, p => p.earned(id))).toBe(true)
  })
})
