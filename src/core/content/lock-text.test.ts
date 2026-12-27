/** @jest-environment node */
import { LOCK_TEXT, PINS } from './lock-text'
import { fits } from '@/test-utils/text-problems'

describe('the texts at a lock', () => {
  it('fit on a page, also after the news about the last pin', () => {
    const clues = PINS.flatMap(pin => pin.clues)
    const pages = [
      clues.map(clue => `Click. Pin 2 of 2. ${clue}`),
      Object.values(LOCK_TEXT).flat(),
    ].flat()
    expect(pages.filter(page => !fits(page))).toEqual([])
  })

  it('never describe two pins in the same words', () => {
    const clues = PINS.flatMap(pin => pin.clues)
    expect(new Set(clues).size).toBe(clues.length)
  })
})
