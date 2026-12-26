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
      'They read it, nod, and shuffle on. Nobody has ever obeyed that sign before.',
    )
  },
}

const keepMoving: SceneChoice = {
  label: 'Keep moving',
  hint: 'They are slow, and in no hurry at all',
  run: addBills,
}

const askThem: SceneChoice = {
  label: 'Ask if they are zombies',
  hint: 'Somebody has to',
  run: c => {
    addBills(c)
    say(
      c,
      SHIP_SPEAKERS,
      'We do not say zombies. The manual says loyal.',
      'The shrimp has been out since Tuesday, and they went back for seconds.',
    )
  },
}

const holdStill: SceneChoice = {
  label: 'Hold still',
  hint: 'As asked. You will be satisfied within the hour',
  run: c => {
    addBills(c)
    setFlag(c, 'heldStill')
    pass(c, 5)
    if (c.s.result) return
    bite(
      c,
      'Someone',
      'You hold still. Someone comes over and recommends the soup, through your sleeve.',
    )
  },
}

const scene: SceneFn = c => ({
  speaker: SHIP_SPEAKERS,
  incident: 'zombies',
  pages: [
    'Wonderful news about the shrimp. For the first time in our history, this ship has satisfied guests.',
    'They do not sleep, they do not leave, and they have stopped complaining. We are as surprised as you are.',
    'It spreads by word of mouth. Mostly mouth. If you are not satisfied yet, please hold still.',
  ],
  choices: [
    inCabin(c) ? checkTheSign : keepMoving,
    askThem,
    ...(isWithinReach(c) && !has(c, 'bitten') ? [holdStill] : []),
  ],
})

const quietAfternoon: SceneFn = () => ({
  pages: [
    'An hour goes by, and nobody recommends the shrimp.',
    'You did that. Nobody will ever know. The cook has a theory.',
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
