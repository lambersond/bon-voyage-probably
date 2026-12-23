/** @jest-environment node */
import { MAX_OPEN_RUNS } from './constants'
import { runsToExpire } from './utils'
import { RUN_LIFETIME_MS } from '@/constants/run'

const NOW = Date.UTC(2026, 0, 2)
const run = (id: string, age: number) => ({
  id,
  startedAt: new Date(NOW - age),
})

describe('runs to expire before one more starts', () => {
  it('keeps recent runs while there is room for another', () => {
    const open = Array.from({ length: MAX_OPEN_RUNS - 1 }, (_, i) =>
      run(`run-${i}`, i),
    )
    expect(runsToExpire(open, NOW)).toEqual([])
    expect(runsToExpire([...open, run('oldest', 100)], NOW)).toEqual(['oldest'])
  })

  it('gives up runs past their lifetime, even with room', () => {
    const open = [
      run('just in time', RUN_LIFETIME_MS),
      run('too old', RUN_LIFETIME_MS + 1),
    ]
    expect(runsToExpire(open, NOW)).toEqual(['too old'])
  })
})
