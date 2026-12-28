import { stat } from '../body'
import { BANDAGE_BELOW, REMEDIES } from '../constants'
import {
  has,
  isIll,
  npcName,
  say,
  setCondition,
  toast,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { FEES } from '../zombies'
import { gains } from './gains'
import { busy, leave, offers, spend, withLeave } from './offers'
import { prose } from './prose'

const { bandage, treatment } = REMEDIES

export function doctorMenu(c: Ctx): SceneChoice[] {
  const { money, health } = c.s.stats
  const out: SceneChoice[] = []
  if (has(c, 'bitten')) {
    out.push({
      label: 'Ask what this will cost',
      hint: `$${FEES.asking}. Questions cost extra`,
      run: q => {
        stat(q, 'money', -FEES.asking)
        say(
          q,
          npcName(q, 'doctor'),
          "That'll be fifteen dollars for the question. See? Now you're annoyed. You're cured.",
        )
      },
    })
  }
  if (isIll(c.s)) {
    out.push({
      label: 'Ask to be treated',
      hint:
        money < treatment.cost
          ? `You need $${treatment.cost}`
          : `${gains(treatment)}. ${has(c, 'norovirus') ? 'Halves' : 'Ends'} the illness`,
      disabled: money < treatment.cost || busy(c, treatment.cost),
      run: q => {
        stat(q, 'money', -treatment.cost)
        // There is no cure for norovirus. Fluids shorten the misery.
        const left = Math.max(0, q.y.noroUntil - q.s.clock)
        q.y.noroUntil = q.s.clock + Math.floor(left / 2)
        q.y.dashAt = 0
        setCondition(q, 'foodPoisoning', false)
        stat(q, 'health', treatment.health)
        stat(q, 'hydration', treatment.water)
        spend(q, treatment.minutes)
        say(
          q,
          npcName(q, 'doctor'),
          'Salts, water, and a stern look. The look does most of the work.',
        )
      },
    })
  }
  if (health < BANDAGE_BELOW) {
    out.push({
      label: 'Get patched up',
      hint: money < bandage.cost ? `You need $${bandage.cost}` : gains(bandage),
      disabled: money < bandage.cost || busy(c, bandage.cost),
      run: q => {
        stat(q, 'money', -bandage.cost)
        stat(q, 'health', bandage.health)
        spend(q, bandage.minutes)
        say(q, npcName(q, 'doctor'), "That's a real bandage. Don't lose it.")
      },
    })
  }
  return out
}

export const medicalScenes: Record<string, SceneFn> = {
  medCabinet: c => ({
    pages: ["The medicine cabinet. It's not locked, but it is being watched."],
    choices: [
      ...offers(c, 'medCabinet'),
      {
        label: 'Help yourself',
        hint: "+20 health, +25 suspicion. These aren't for guests",
        run: q => {
          stat(q, 'health', 20)
          stat(q, 'suspicion', 25)
          toast(
            q,
            'You take two of the green pills. You feel better. Behind you, a camera zooms in.',
          )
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
