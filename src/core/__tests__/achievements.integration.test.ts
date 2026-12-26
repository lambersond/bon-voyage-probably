/** @jest-environment node */
import { ACHIEVEMENTS } from '@/core'
import { PROP_TEXT } from '@/core/content'
import { EXPERT, HERMIT } from '@/test-utils/bot'
import {
  clockOf,
  DIVE,
  LAZY,
  propsOf,
  reach,
  type Plan,
} from '@/test-utils/plans'
import type { Player } from '@/test-utils/player'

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
          when: p => clockOf(p) > 1000 && p.state.stats.money >= 10,
          targets: p => p.npc('steward'),
          label: 'Leave a tip',
        },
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
              e => e.t === 'toast' && e.text.startsWith('You have iceberg'),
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
  botanist: [EXPERT, { prefer: ['Look at that potted plant'] }],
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
}

describe('achievements', () => {
  it('has a plan for each one', () => {
    const planned = Object.keys(FEATS).toSorted()
    expect(planned).toEqual(ACHIEVEMENTS.map(a => a.id).toSorted())
  })

  it.each(Object.entries(FEATS))('can earn %s', (id, plan) => {
    expect(reach(plan, p => p.earned(id))).toBe(true)
  })
})
