import type { DialogueView } from '@/core'

/**
 * The next choice the player may pick, going around at the ends. Without a
 * place to start from, it is the first or the last one.
 */
export const nextChoice = (
  choices: DialogueView['choices'],
  from: number | undefined,
  by: number,
) => {
  let next = from ?? (by > 0 ? -1 : 0)
  for (let i = 0; i < choices.length; i++) {
    next = (next + by + choices.length) % choices.length
    if (!choices[next]!.disabled) break
  }
  return next
}

/** Tells pages apart, so each starts to type from the beginning. */
export const pageId = ({ page, speaker, pages }: DialogueView) =>
  `${page}|${speaker}|${pages.join(',')}`
