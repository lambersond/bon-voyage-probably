import type { Player } from './player'
import type { Spot } from '@/core'

const last = (_: string[], open: number[]) => open.at(-1)!

/**
 * Goes there, whatever comes up on the way, and says what there is to say.
 * Gives the first of these answers that is on offer, else the last one there is.
 */
export function visit(p: Player, spots: Spot[], ...answers: string[]) {
  const isThere = () => {
    if (!p.state.dialogue) return p.approach(spots)
    p.answer(last)
    return false
  }
  for (let n = 0; n < 400 && !isThere(); n++);

  const said: string[] = []
  const offered: string[] = []
  while (p.state.dialogue) {
    const { choices, page, pages } = p.state.dialogue
    said.push(pages[page]!)
    if (page === pages.length - 1) offered.push(...choices.map(q => q.label))
    p.answer((labels, open) => {
      const wanted = answers.map(answer => labels.indexOf(answer))
      return wanted.find(i => open.includes(i)) ?? last(labels, open)
    })
  }
  return { said: said.join(' '), offered }
}
