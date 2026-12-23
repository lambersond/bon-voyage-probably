import type { GameState } from '@/core'

const MAX_PAGE = 140
const MAX_LABEL = 36
const MAX_HINT = 64
const MAX_CHOICES = 8

export const isPlain = (text: string) => /^[\u0020-\u007E]+$/.test(text)

/** Whether a text can be shown: printable ASCII that fits its box. */
export const fits = (text: string, longest = MAX_PAGE) =>
  isPlain(text) && text.length <= longest

/** What is wrong with the dialogue on the screen, if anything. */
export function textProblems({ dialogue, ship }: GameState): string[] {
  if (!dialogue) return []
  const { pages, choices } = dialogue
  // "Brian, towel enthusiast has a list" lacks a comma after the title.
  const titled = ship.npcs.filter(npc => npc.name.includes(','))
  const texts = [...pages, ...choices.flatMap(q => [q.label, q.hint ?? ''])]
  const problems = [
    ...pages.filter(page => !fits(page)),
    ...pages.filter(page => titled.some(npc => page.includes(`${npc.name} `))),
    ...texts.filter(text => /\b[01] (?:steps|minutes)\b/.test(text)),
    ...choices.map(q => q.label).filter(label => !fits(label, MAX_LABEL)),
    ...choices.flatMap(q => q.hint ?? []).filter(hint => !fits(hint, MAX_HINT)),
  ]
  if (pages.length === 0) problems.push('no pages')
  if (choices.length > MAX_CHOICES) problems.push('too many choices')
  if (choices.length > 0 && choices.every(q => q.disabled)) {
    problems.push(`no way on from: ${pages.join(' ')}`)
  }
  return problems
}
