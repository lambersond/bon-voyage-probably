import { render, screen } from '@testing-library/react'
import { BagList } from './bag-list'
import { sysOf } from '@/core/context'
import { awake, awakeOn, visit } from '@/test-utils/player'
import type { ItemId } from '@/core'

const FINDS: ItemId[] = ['tape', 'ladle', 'socks', 'whistle', 'photo']

describe('components/play/bag/bag-list', () => {
  it('should say what each thing is like, and what on the list it is for', () => {
    const p = awakeOn(s => sysOf(s).favors.some(f => f.id === 'mateGifts'))
    visit(p, p.npc('mate'))
    render(<BagList state={{ ...p.state, bag: [...FINDS, 'jacket'] }} />)
    const rows = screen.getAllByRole('listitem').map(row => row.textContent)
    expect(rows).toEqual([
      expect.stringMatching(/^Roll of tape sticky/),
      expect.stringMatching(/^Soup ladle metal/),
      expect.stringMatching(/^Pair of socks soft/),
      expect.stringMatching(/^Whistle loud/),
      expect.stringMatching(/^Gangway photo flat/),
      expect.stringMatching(/^Life jacket Hot/),
    ])
    // Three people at home get something, and nobody has asked for the rest.
    expect(screen.getAllByText(/^On your list/)).toHaveLength(3)
  })

  it('should say where things come from while there are none', () => {
    render(<BagList state={awake('deck').state} />)
    expect(screen.getByText(/Your bag is empty/)).toBeInTheDocument()
  })
})
