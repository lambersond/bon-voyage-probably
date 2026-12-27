/** @jest-environment node */
import { stat } from './body'
import { sysOf, type Ctx } from './context'
import { awake } from '@/test-utils/player'
import type { GameEvent } from './types'

/** What a jump from one amount of suspicion to another sets off. */
function jump(from: number, to: number) {
  const { state } = awake('jump')
  const s = { ...state, stats: { ...state.stats, suspicion: from } }
  const y = { ...sysOf(state) }
  const ev: GameEvent[] = []
  stat({ s, y, ev } as unknown as Ctx, 'suspicion', to - from)
  return {
    scenes: y.queue.flatMap(({ scene }) => scene?.id ?? []),
    remarks: ev.flatMap(e => (e.t === 'toast' ? [e.text] : [])),
  }
}

describe('suspicion', () => {
  it('has a file opened at 60, however far it jumps', () => {
    expect(jump(55, 65)).toEqual({ scenes: ['file'], remarks: [] })
    expect(jump(55, 85)).toEqual({
      scenes: ['file'],
      remarks: ['The crew stops talking when you walk by.'],
    })
    expect(jump(65, 70)).toEqual({ scenes: [], remarks: [] })
  })
})
