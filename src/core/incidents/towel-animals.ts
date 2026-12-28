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
    'There are towel animals all over your cabin. When you left, there was one swan.',
    `${shortName(c, 'mate')} hasn't moved. The animals have.`,
  ],
  choices: [
    {
      label: 'Turn them to face the wall',
      hint: '5 minutes. It seems wise',
      run: q => {
        pass(q, 5)
        narrate(
          q,
          "You turn them all to face the wall. You blink. They're all facing you again.",
        )
      },
    },
    {
      label: 'Introduce yourself',
      hint: "It's only polite",
      run: q => {
        setFlag(q, 'greeted')
        stat(q, 'health', 5)
        narrate(
          q,
          'You tell them your name. One of them waves a damp ear. You feel oddly rested.',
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
