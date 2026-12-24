import { stat } from '../body'
import {
  has,
  npcName,
  say,
  setCondition,
  toast,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { pass } from '../minute'
import { busy, leave, offers, withLeave } from './offers'
import { prose } from './prose'

export function doctorMenu(c: Ctx): SceneChoice[] {
  const { money, health } = c.s.stats
  const ill = has(c, 'norovirus') || has(c, 'foodPoisoning')
  const out: SceneChoice[] = []
  if (ill) {
    out.push({
      label: 'Ask to be treated',
      hint: money < 60 ? 'You need $60' : '$60, 20 minutes. Helps, but no cure',
      disabled: money < 60,
      run: q => {
        stat(q, 'money', -60)
        // There is no cure for norovirus. Fluids shorten the misery.
        const left = Math.max(0, q.y.noroUntil - q.s.clock)
        q.y.noroUntil = q.s.clock + Math.floor(left / 2)
        q.y.dashAt = 0
        setCondition(q, 'foodPoisoning', false)
        stat(q, 'health', 10)
        stat(q, 'hydration', 30)
        pass(q, 20)
        say(
          q,
          npcName(q, 'doctor'),
          'Salts, water, and a stern look. There is no cure, only waiting.',
        )
      },
    })
  }
  if (health < 70) {
    out.push({
      label: 'Get patched up',
      hint: money < 30 ? 'You need $30' : '$30, 20 minutes',
      disabled: money < 30 || busy(c),
      run: q => {
        stat(q, 'money', -30)
        pass(q, 20)
        stat(q, 'health', 30)
        say(q, npcName(q, 'doctor'), 'That is a real bandage. Do not lose it.')
      },
    })
  }
  return out
}

export const medicalScenes: Record<string, SceneFn> = {
  medCabinet: c => ({
    pages: ['The medicine cabinet. It is not locked. It is being watched.'],
    choices: [
      ...offers(c, 'medCabinet'),
      {
        label: 'Help yourself',
        hint: 'Good for you, bad for your file',
        run: q => {
          stat(q, 'health', 20)
          stat(q, 'suspicion', 25)
          toast(q, 'You take two of the green ones. They hum.')
        },
      },
      leave('Hands off'),
    ],
  }),

  medBed: c => ({
    pages: [prose(c, 'medBed', c.s.clock)],
    choices: withLeave(offers(c, 'medBed')),
  }),
}
