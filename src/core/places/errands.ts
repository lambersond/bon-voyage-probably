import { stat } from '../body'
import {
  flag,
  narrate,
  npcName,
  open,
  part,
  say,
  setFlag,
  shortName,
  take,
  type Ctx,
  type Errand,
  type SceneChoice,
  type SceneFn,
} from '../context'
import {
  answersFor,
  ERRANDS,
  errandsOf,
  errandsWith,
  labelOf,
  moveOn,
  stepOf,
} from '../favors'
import { isBelow } from '../grid'
import { pass } from '../minute'
import { takeFork } from './locks'
import { busy } from './offers'

/** Dollars for an errand, or what it takes off the file instead. */
const PAY = 40
const GOOD_WORD = -12

/** Anything that takes longer has to wait for the end of a countdown. */
const QUICK = 3

/** The pages, with the names of the people for their ids. */
const withNames = (c: Ctx, pages: string[]) =>
  pages.map(page =>
    page.replaceAll(/\{\w+\}/g, id => shortName(c, id.slice(1, -1))),
  )

/** Goes about a step in one of the ways that there are. */
function answer(c: Ctx, errand: Errand, index: number) {
  const { answers, npc } = stepOf(errand)!
  const { flag: name, gets, gives, health, minutes, ...what } = answers[index]!
  pass(c, minutes ?? 0)
  if (c.s.result) return
  if (health) stat(c, 'health', health)
  if (gives) part(c, gives)
  if (gets === 'fork') takeFork(c)
  else if (gets) take(c, gets)
  if (name) setFlag(c, name)
  const { reply = [], sight, stays } = what
  if (!stays) moveOn(c, errand)
  const isLast = errand.step === ERRANDS[errand.id]!.steps.length - 1
  if (isLast && !stays) return open(c, 'errandPaid', `${errand.id}:${index}`)
  if (reply.length > 0) {
    say(c, npc && npcName(c, npc), ...withNames(c, reply))
  }
  if (sight) narrate(c, sight)
}

/** For whoever has said "not today" before. */
export const secondThoughts = (c: Ctx, npcId: string): SceneChoice[] =>
  errandsWith(c.s, npcId)
    .filter(({ id }) => flag(c, `asked:${id}`))
    .map(({ id }) => ({
      label: labelOf(id),
      hint: 'You said not today. It is still today',
      run: q => open(q, 'errand', id),
    }))

export const errandScenes: Record<string, SceneFn> = {
  /** arg is the id of the errand. */
  errand: (c, arg) => {
    const errand = errandsOf(c.s).find(({ id }) => id === arg)!
    const step = stepOf(errand)!
    return {
      speaker: step.npc && npcName(c, step.npc),
      pages: withNames(c, step.pages),
      choices: answersFor(c.s, step).map((row): SceneChoice => ({
        label: row.label,
        hint: row.hint,
        disabled: (row.minutes ?? 0) > QUICK && busy(c),
        run: q => answer(q, errand, step.answers.indexOf(row)),
      })),
    }
  },

  /** arg is "errandId:index", for the last answer. That is when it is paid. */
  errandPaid: (c, arg) => {
    const [id = '', index] = arg.split(':')
    const { answers, npc } = ERRANDS[id]!.steps.at(-1)!
    const down = isBelow(c.s.ship, c.s.player) ? ', even down here' : ''
    return {
      speaker: npc && npcName(c, npc),
      pages: withNames(c, answers[Number(index)]!.reply!),
      choices: [
        { label: `Take the $${PAY}`, run: q => stat(q, 'money', PAY) },
        {
          label: 'Say it was nothing',
          hint: `${GOOD_WORD} suspicion. Word gets around${down}`,
          run: q => stat(q, 'suspicion', GOOD_WORD),
        },
      ],
    }
  },
}
