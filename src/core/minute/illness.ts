import { harm, stat } from '../body'
import { ILL_MINUTES } from '../constants'
import { has, later, setCondition, setFlag, toast, type Ctx } from '../context'
import { setOutbreak } from './outbreak'

export function illness(c: Ctx) {
  const { s, y } = c
  if (y.noroAt > 0 && s.clock >= y.noroAt && !has(c, 'norovirus')) {
    y.noroAt = 0
    y.noroDone = true
    y.noroUntil = s.clock + ILL_MINUTES.norovirus
    y.dashAt = s.clock + 15
    setFlag(c, 'infected')
    setCondition(c, 'norovirus', true)
    setOutbreak(c, s.outbreak + 1)
    later(c, {
      text: {
        pages: [
          'Your stomach clears its throat. It is norovirus.',
          'It will wear you down for hours. Drink, nap in your cabin, or pay the medic.',
        ],
      },
    })
  }
  if (has(c, 'norovirus')) {
    if (s.clock >= y.noroUntil) {
      setCondition(c, 'norovirus', false)
      toast(c, 'The bug has left you. It took some things.')
    } else if ((y.noroUntil - s.clock) % 115 === 0) y.dashAt = s.clock
  }
  if (y.foodAt > 0 && s.clock >= y.foodAt) {
    y.foodAt = 0
    y.foodUntil = s.clock + ILL_MINUTES.foodPoisoning
    y.dashAt = s.clock + 6
    setCondition(c, 'foodPoisoning', true)
    stat(c, 'hydration', -20)
    harm(c, 32, 'foodPoisoning')
    later(c, {
      text: {
        pages: ['What you ate has reached a decision. It is a hard no.'],
      },
    })
  }
  if (has(c, 'foodPoisoning') && s.clock >= y.foodUntil) {
    setCondition(c, 'foodPoisoning', false)
    toast(c, 'The food has finished with you.')
  }
}
