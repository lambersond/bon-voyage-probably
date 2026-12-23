/** @jest-environment node */
import { ACHIEVEMENTS } from './achievements'
import { isPlain } from '@/test-utils/text-problems'

describe('ACHIEVEMENTS', () => {
  it('has distinct names, plain text and some secrets', () => {
    const names = new Set(ACHIEVEMENTS.map(a => a.name))
    expect(names.size).toBe(ACHIEVEMENTS.length)
    expect(ACHIEVEMENTS.filter(a => !isPlain(a.description))).toEqual([])
    expect(ACHIEVEMENTS.some(a => a.secret)).toBe(true)
  })
})
