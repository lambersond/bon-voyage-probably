import { stat } from '../body'
import { SHIP_SPEAKERS } from '../constants'
import { narrate, setCondition, toast, type SceneFn } from '../context'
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
    'There is no cause for alarm. We have run out of lights.',
    'And pumps. And fridges. Please enjoy the mood.',
  ],
  choices: [
    {
      label: 'Buy a glow stick',
      hint: '$10. You will see further, and trip on less',
      run: q => {
        stat(q, 'money', -10)
        setCondition(q, 'glow', true)
        narrate(q, 'It is pink. You are now a landmark.')
      },
    },
    {
      label: 'Feel your way along',
      hint: 'Free. You will find some furniture',
      run: q => toast(q, 'You put a hand out. Something puts one back.'),
    },
    {
      label: 'Wait where you are until it passes',
      hint: '75 minutes without a drink, and no bruises',
      run: q => {
        pass(q, 75)
        narrate(q, 'You wait in the dark and hear a great many secrets.')
      },
    },
  ],
})

export const powerLoss: Incident = {
  id: 'powerLoss',
  rule,
  scenes: { powerLoss: scene },
}
