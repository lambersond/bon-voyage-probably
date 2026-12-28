import { stat } from '../body'
import { SHIP_SPEAKERS } from '../constants'
import { narrate, setCondition, take, toast, type SceneFn } from '../context'
import { pass } from '../minute'
import { timeAt } from '../time'
import type { Incident, Rule } from './types'

const rule: Rule = {
  from: [timeAt(12), timeAt(21)],
  to: timeAt(22, 30),
  ready: () => true,
  setup: c => {
    c.y.darkUntil = c.s.clock + 75
    setCondition(c, 'dark', true)
  },
}

const scene: SceneFn = () => ({
  speaker: SHIP_SPEAKERS,
  incident: 'powerLoss',
  pages: [
    "There's no cause for alarm. We've just run out of lights.",
    'And water fountains. And fridges. Please enjoy the mood lighting.',
  ],
  choices: [
    {
      label: 'Buy a glow stick',
      hint: "$10. You'll see farther, and trip over less",
      run: q => {
        stat(q, 'money', -10)
        take(q, 'glowStick')
        narrate(q, "It's pink. You're now a landmark.")
      },
    },
    {
      label: 'Feel your way along the walls',
      hint: "Free. You'll find the furniture, one bruise at a time",
      run: q => toast(q, 'You reach for the wall. Somebody shakes your hand.'),
    },
    {
      label: 'Wait here until the lights are back',
      hint: '75 minutes without a drink, but no bruises',
      run: q => {
        pass(q, 75)
        narrate(
          q,
          'You wait in the dark and overhear a lot of secrets. Most of them are about the shrimp.',
        )
      },
    },
  ],
})

export const powerLoss: Incident = {
  id: 'powerLoss',
  rule,
  scenes: { powerLoss: scene },
}
