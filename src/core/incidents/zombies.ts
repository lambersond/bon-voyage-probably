import { SHIP_SPEAKERS } from '../constants'
import {
  has,
  inCabin,
  say,
  setFlag,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { addBills } from '../goals'
import { pass } from '../minute'
import { timeAt } from '../time'
import { bite, isWithinReach, startOutbreak } from '../zombies'
import { followUp } from './follow-up'
import type { Incident, Rule } from './types'

/** Minutes until enough people have heard how good the shrimp was. */
const WORD_TRAVELS = 60

const rule: Rule = {
  from: [timeAt(13), timeAt(15)],
  to: timeAt(21),
  ready: c => !has(c, 'dark'),
  setup: startOutbreak,
}

const checkTheSign: SceneChoice = {
  label: 'Check the sign on your door',
  hint: 'It says DO NOT DISTURB',
  run: c => {
    addBills(c)
    say(
      c,
      undefined,
      'The satisfied guests read it, nod, and shuffle on. Nobody has ever obeyed that sign before.',
    )
  },
}

const keepMoving: SceneChoice = {
  label: 'Keep moving',
  hint: "They're slow, and in no hurry at all",
  run: addBills,
}

const askThem: SceneChoice = {
  label: "Ask if they're zombies",
  hint: 'Somebody has to',
  run: c => {
    addBills(c)
    say(
      c,
      SHIP_SPEAKERS,
      'We don\'t say "zombies." The manual says "loyal guests."',
      "The shrimp has been out since Tuesday, and they still went back for seconds. That's loyalty.",
    )
  },
}

const holdStill: SceneChoice = {
  label: 'Hold still',
  hint: "As requested. You'll be one of them within the hour",
  run: c => {
    addBills(c)
    setFlag(c, 'heldStill')
    pass(c, 5)
    if (c.s.result) return
    bite(
      c,
      'Someone',
      'You hold still. A guest walks up, recommends the soup, and bites you through your sleeve.',
    )
  },
}

const scene: SceneFn = c => ({
  speaker: SHIP_SPEAKERS,
  incident: 'zombies',
  pages: [
    'Wonderful news about the shrimp. For the first time in our history, this ship has satisfied guests.',
    "They don't sleep, they don't leave, and they've stopped complaining. We're as surprised as you are.",
    "It spreads by word of mouth. Mostly mouth. If you're not satisfied yet, please hold still.",
  ],
  choices: [
    inCabin(c) ? checkTheSign : keepMoving,
    askThem,
    ...(isWithinReach(c) && !has(c, 'bitten') ? [holdStill] : []),
  ],
})

const quietAfternoon: SceneFn = () => ({
  pages: [
    "It's been a while since you dumped the shrimp. Nobody has turned green. Nobody has bitten anybody.",
    "That's all thanks to you. Nobody will ever know. The chef has a theory, though.",
  ],
  choices: [],
})

export const zombies: Incident = {
  id: 'zombies',
  rule,
  scenes: { zombies: scene, quietAfternoon },
}

/** Whoever has eaten the shrimp tells everyone. That is how it starts. */
export function recommend(c: Ctx) {
  const at = c.s.clock + WORD_TRAVELS
  if (at > rule.to) return
  const planned = c.y.sched.find(q => q.id === 'zombies')
  c.y.sched = [
    { id: 'zombies', from: Math.min(at, planned?.from ?? at), to: rule.to },
    ...c.y.sched.filter(q => q !== planned),
  ]
}

/** Without any shrimp there is nothing to recommend. */
export function binTheShrimp(c: Ctx) {
  c.y.sched = c.y.sched.filter(q => q.id !== 'zombies')
  followUp(c, 'quietAfternoon', WORD_TRAVELS)
}
