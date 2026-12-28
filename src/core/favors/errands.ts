import { setFlag, sysOf, toast, type Ctx, type Errand } from '../context'
import { ERRAND_POINTS } from './constants'
import { ERRANDS_ABOVE } from './errands-above'
import { ERRANDS_BELOW } from './errands-below'
import type { Deck, GameState, ItemId, Prop } from '../types'
import type { AnswerDef, ErrandDef, StepDef } from './types'

/** Everything that leads below deck, by its id. */
export const ERRANDS: Record<string, ErrandDef> = {
  ...ERRANDS_ABOVE,
  ...ERRANDS_BELOW,
}

/** Whoever asks for it has the first step. */
export const ownerOf = ({ steps }: ErrandDef) => steps[0]!.npc!

export const errandsOf = (s: GameState) => sysOf(s).errands

/** What is to be done next. Nothing, once all of it is done. */
export const stepOf = ({ id, step }: Errand): StepDef | undefined =>
  ERRANDS[id]!.steps[step]

export const isOver = (errand: Errand) => stepOf(errand) === undefined

/** What it is worth in the end. It is more, the deeper it leads. */
export const pointsFor = ({ id }: Errand) => ERRAND_POINTS[ERRANDS[id]!.deck]!

/** What it takes somebody for right now. What is under way comes first. */
export const errandsWith = (s: GameState, npcId: string) =>
  errandsOf(s)
    .filter(errand => stepOf(errand)?.npc === npcId)
    .toSorted((a, b) => b.step - a.step)

/** The errand whose next step is about this very thing. */
export const errandAt = (s: GameState, { id }: Prop) =>
  errandsOf(s).find(errand => {
    const step = stepOf(errand)
    return errand.propId === id && step !== undefined && !step.npc
  })

/** What there is to say about a step, for whoever has what it needs. */
export const answersFor = (
  { bag }: GameState,
  { answers }: StepDef,
): AnswerDef[] => answers.filter(({ needs }) => !needs || bag.includes(needs))

/** What is still to be done, of all that is posted above or below deck. */
export const noticesFrom = (s: GameState, where: 'above' | 'below') => {
  const table = where === 'above' ? ERRANDS_ABOVE : ERRANDS_BELOW
  return errandsOf(s).filter(errand => table[errand.id] && !isOver(errand))
}

/** What the player has brought somebody for an errand. */
export function broughtFor(s: GameState, npcId: string): ItemId | undefined {
  const items = errandsWith(s, npcId).flatMap(errand =>
    stepOf(errand)!.answers.flatMap(({ gives }) => gives ?? []),
  )
  return items.find(item => s.bag.includes(item))
}

/** Whether something is still to be handed over, now or later. */
export const isMeantFor = ({ id, step }: Errand, item: ItemId) =>
  ERRANDS[id]!.steps.slice(step).some(({ answers }) =>
    answers.some(({ gives }) => gives === item),
  )

/** Whether the crew of a deck knows the player, who has done something there. */
export const isKnownOn = (s: GameState, { number }: Deck) =>
  errandsOf(s).some(({ id, step }) => {
    const { deck, friendsAfter } = ERRANDS[id]!
    return deck === number && step >= friendsAfter
  })

/** On to the next step. */
export function moveOn(c: Ctx, { id, step }: Errand) {
  const { deck, friendsAfter, label, steps } = ERRANDS[id]!
  const done = step + 1
  c.y.errands = c.y.errands.map(e => (e.id === id ? { ...e, step: done } : e))
  if (done === steps.length) {
    setFlag(c, `done:${id}`)
    toast(c, `Done: ${label}`)
  }
  if (done === friendsAfter) {
    toast(
      c,
      `The crew on deck ${deck} knows you now. Nobody down there will report you.`,
    )
  }
}
