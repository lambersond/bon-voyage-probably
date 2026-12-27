/** @jest-environment node */
import { remark, sysOf, type Ctx } from '.'
import { awake } from '@/test-utils/player'

describe('remark', () => {
  it('leaves three minutes between two of them, unless it is urgent', () => {
    const { state } = awake('deck')
    const y = { ...sysOf(state), flags: {} }
    const c = { s: { ...state }, y, ev: [] } as unknown as Ctx
    const said = [0, 2, 1].map(minutes => {
      c.s.clock += minutes
      return remark(c, 'Something.')
    })
    expect(said).toEqual([true, false, true])
    expect(remark(c, 'Something else.', true)).toBe(true)
  })
})
