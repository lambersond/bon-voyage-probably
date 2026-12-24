/** @jest-environment node */
import { TWO_OF_THE_CREW } from '../constants'
import { sysOf } from '../context'
import { awake } from '@/test-utils/player'

describe('two of the crew', () => {
  it('wait until a countdown is over', () => {
    const p = awake('deck')
    const until = p.state.clock + 4
    p.state = {
      ...p.state,
      stats: { ...p.state.stats, suspicion: 100 },
      urgent: { label: 'Get to a toilet', minutesLeft: 4 },
      sys: { ...sysOf(p.state), urgent: { kind: 'toilet', until } },
    }
    const areHere = () => p.state.dialogue?.speaker === TWO_OF_THE_CREW
    for (let n = 0; n < 20 && !areHere(); n++) {
      p.act(p.state.dialogue ? { t: 'advance' } : { t: 'wait' })
    }
    expect(areHere()).toBe(true)
    expect(p.state.clock).toBeGreaterThanOrEqual(until)
  })
})
