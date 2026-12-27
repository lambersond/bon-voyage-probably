import type { Player } from './player'
import type { Spot } from '@/core'

const last = (_: string[], open: number[]) => open.at(-1)!

/** Whoever is on their way somewhere does not turn back at the rope. */
const onward = (labels: string[], open: number[]) => {
  const over = labels.indexOf('Step over the rope')
  return open.includes(over) ? over : last(labels, open)
}

/**
 * Goes there, whatever comes up on the way, and says what there is to say.
 * Gives the first of these answers that is on offer, else the last one there is.
 */
export function visit(p: Player, spots: Spot[], ...answers: string[]) {
  const isThere = () => {
    if (!p.state.dialogue) return p.approach(spots)
    p.answer(onward)
    return false
  }
  let tries = 0
  while (!isThere()) if (++tries > 600) throw new Error('never got there')

  const said: string[] = []
  const offered: string[] = []
  while (p.state.dialogue) {
    const { choices, page, pages } = p.state.dialogue
    said.push(pages[page]!)
    if (page === pages.length - 1) offered.push(...choices.map(q => q.label))
    p.answer((labels, open) => {
      // Whoever comes from behind has to say hello first.
      const wanted = [...answers, 'Say hello'].map(q => labels.indexOf(q))
      return wanted.find(i => open.includes(i)) ?? last(labels, open)
    })
  }
  return { said: said.join(' '), offered }
}
