import { stat } from '../body'
import {
  addProps,
  inCabin,
  narrate,
  roll,
  setFlag,
  shortName,
  toast,
  type Ctx,
  type SceneFn,
} from '../context'
import { pass } from '../minute'
import { timeAt } from '../time'
import { freeTile } from './free-tile'
import type { Incident, Rule } from './types'

function cabinFloor(c: Ctx): number[] {
  const { ship } = c.s
  const home = ship.rooms.find(q => q.kind === 'playerCabin')!
  const out: number[] = []
  for (let y = home.y; y < home.y + home.h; y++) {
    for (let x = home.x; x < home.x + home.w; x++) {
      const i = y * ship.width + x
      if (freeTile(c, i)) out.push(i)
    }
  }
  const wanted = Math.min(3, Math.max(1, out.length - 2))
  while (out.length > wanted) out.splice(roll(c, 0, out.length - 1), 1)
  return out
}

const rule: Rule = {
  from: [timeAt(13), timeAt(18)],
  to: timeAt(23, 45),
  ready: c => inCabin(c),
  setup: c => addProps(c, 'towelAnimal', cabinFloor(c)),
}

const scene: SceneFn = c => ({
  incident: 'towelAnimals',
  pages: [
    'There are towel animals in your cabin. You left one swan.',
    `${shortName(c, 'mate')} has not moved. The animals have.`,
  ],
  choices: [
    {
      label: 'Turn them to face the wall',
      hint: '5 minutes. It seems wise',
      run: q => {
        pass(q, 5)
        narrate(q, 'You turn them around. You wash. They are facing you.')
      },
    },
    {
      label: 'Introduce yourself',
      hint: 'It is only polite',
      run: q => {
        setFlag(q, 'greeted')
        stat(q, 'health', 5)
        narrate(
          q,
          'You say your name. A damp ear settles. You feel oddly rested.',
        )
      },
    },
    {
      label: 'Say nothing',
      hint: 'They started it',
      run: q => toast(q, 'You all agree to say nothing.'),
    },
  ],
})

export const towelAnimals: Incident = {
  id: 'towelAnimals',
  rule,
  scenes: { towelAnimals: scene },
}
