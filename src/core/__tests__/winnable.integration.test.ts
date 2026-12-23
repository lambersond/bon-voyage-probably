/** @jest-environment node */
import { createGame } from '@/core'
import { EXPERT, HERMIT, playDay } from '@/test-utils/bot'
import { Player } from '@/test-utils/player'

const SEEDS = 2000

const isWonBy = (style: typeof EXPERT, i: number) => {
  const p = new Player(createGame(`win-${i}`))
  playDay(p, style, i + 1)
  return p.earned('survivor')
}

describe('winnable', () => {
  it(`can be won on ${SEEDS} seeds`, () => {
    const seeds = Array.from({ length: SEEDS }, (_, i) => i)
    const lost = seeds.filter(i => !isWonBy(HERMIT, i) && !isWonBy(EXPERT, i))
    expect(lost).toEqual([])
  })
})
