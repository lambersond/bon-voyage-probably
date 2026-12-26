import { shipFrom } from './utils'
import { dailySeed } from '@/core'

describe('app/beta-test/shipFrom', () => {
  it('should take the number of a ship', () => {
    expect(shipFrom('3f9a01bc')).toBe('3f9a01bc')
  })

  it.each([undefined, '', 'a ship', 'TxT77439PtLw', ['3f9a01bc', 'x']])(
    'should take nothing else, such as %j',
    name => {
      expect(shipFrom(name)).toBeUndefined()
    },
  )

  it('should not let anybody practice on the ship of a day', () => {
    expect(shipFrom(dailySeed('2030-03-01'))).toBeUndefined()
  })
})
