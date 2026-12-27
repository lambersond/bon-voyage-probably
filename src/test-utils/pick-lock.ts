import { PINS } from '@/core/content/lock-text'

/** What moves the pin that a page describes, if it describes one. */
export const answerTo = (page: string) =>
  PINS.find(({ clues }) => clues.some(clue => page.endsWith(clue)))?.answer
