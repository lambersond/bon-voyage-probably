/** @jest-environment node */
import { EXPERT } from '@/test-utils/bot'
import {
  always,
  clockOf,
  DIVE,
  LAZY,
  propsOf,
  reach,
  type Plan,
} from '@/test-utils/plans'
import type { DeathCause } from '@/core'
import type { Player } from '@/test-utils/player'

const railing = (p: Player) => p.tiles('railing')

const DEATHS: Record<DeathCause, Plan> = {
  dehydration: [{ ...LAZY, thirsty: -1, washes: false }, {}],
  norovirus: [
    { ...LAZY, thirsty: -1, washes: false },
    {
      prefer: ['Hold the bucket', 'Hop over it', 'Take some melon'],
      errands: [
        {
          when: p => !p.state.conditions.includes('norovirus'),
          targets: propsOf('buffetCounter'),
          label: 'Take some melon',
        },
        {
          when: always,
          targets: propsOf('bed', 'playerCabin'),
          label: 'Not now',
        },
      ],
    },
  ],
  foodPoisoning: [
    { ...LAZY, washes: false },
    {
      errands: [
        {
          when: p => p.state.stats.health > 50,
          targets: propsOf('stage'),
          label: 'Stage dive',
        },
        {
          when: always,
          targets: propsOf('buffetCounter'),
          label: 'Try the mystery stew',
        },
      ],
    },
  ],
  overboard: [
    { ...LAZY, washes: false },
    {
      prefer: ['Climb up one rung', 'Put both arms in the air'],
      errands: [{ when: p => clockOf(p) > 600, targets: railing }],
    },
  ],
  murderedByCrew: [
    LAZY,
    {
      prefer: ['Follow them', "Ask what's in the laundry"],
      errands: [
        { when: always, targets: propsOf('console'), label: 'Press something' },
      ],
    },
  ],
  rogueWave: [
    { ...LAZY, washes: false },
    {
      prefer: ['Stay out here', 'Go out and film'],
      errands: [{ when: p => clockOf(p) > 660, targets: railing }],
    },
  ],
  iceberg: [LAZY, { deaf: true }],
  injury: [LAZY, DIVE],
  satisfied: [
    LAZY,
    {
      deaf: true,
      prefer: ['Eat the shrimp'],
      errands: [
        {
          when: p => clockOf(p) > 630 && clockOf(p) < 700,
          targets: propsOf('buffetCounter'),
          label: 'Take some melon',
        },
      ],
    },
  ],
}

const firstLine = (p: Player) => p.state.result!.breakdown[0]!.label

const isHome = (p: Player) => firstLine(p).startsWith('In your own cabin')

const isOutside = (p: Player) =>
  p.state.result!.outcome === 'survived' && firstLine(p).includes('not')

const isTidiedUp = (p: Player) =>
  p.state.result!.cause === 'murderedByCrew' && p.state.clock === 1440

describe('endings', () => {
  it.each(Object.entries(DEATHS))('can end in %s', (cause, plan) => {
    expect(reach(plan, p => p.state.result?.cause === cause)).toBe(true)
  })

  it('can end in the cabin', () => {
    const plan: Plan = [EXPERT, {}]
    expect(reach(plan, isHome)).toBe(true)
  })

  it('can end alive somewhere else', () => {
    const plan: Plan = [
      { ...EXPERT, goals: false },
      {
        errands: [
          {
            when: p => clockOf(p) > 1300,
            targets: propsOf('stage'),
            label: 'Stay off',
          },
        ],
      },
    ]
    expect(reach(plan, isOutside)).toBe(true)
  })

  it('is fatal to be outside at midnight with a thick file', () => {
    const plan: Plan = [
      { ...EXPERT, goals: false },
      {
        prefer: ["Ask what's in the laundry"],
        errands: [
          {
            when: p => clockOf(p) > 1280 && p.state.stats.suspicion < 60,
            targets: propsOf('console'),
            label: 'Press something',
          },
          {
            when: p => clockOf(p) > 1280,
            targets: propsOf('helm'),
            label: 'Hands',
          },
        ],
      },
    ]
    expect(reach(plan, isTidiedUp)).toBe(true)
  })
})
