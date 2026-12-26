import { render, screen } from '@testing-library/react'
import { DeckMap } from './deck-map'
import { drawMap } from './draw-map'
import { exploringSession } from '@/test-utils/client/sessions'

jest.mock('./draw-map')

const state = exploringSession().getState()
const { rooms } = state.ship
const buffet = rooms.find(({ kind }) => kind === 'buffet')!

describe('components/play/deck-map', () => {
  beforeEach(() => {
    const pen = {} as CanvasRenderingContext2D
    jest
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => pen as never)
  })
  afterEach(() => jest.restoreAllMocks())

  it('should say which rooms are still unknown, but not of the pool', () => {
    render(<DeckMap state={state} visited={new Set()} />)
    expect(screen.getByText('Buffet, not seen')).toBeInTheDocument()
    expect(screen.getByText('Pool')).toBeInTheDocument()
    expect(screen.getByText('Gift shop, not seen')).toBeInTheDocument()
  })

  it('should explain the green squares once there are any', () => {
    const visited = new Set<string>()
    const { rerender } = render(<DeckMap state={state} visited={visited} />)
    expect(screen.queryByText('Satisfied guest')).not.toBeInTheDocument()
    const npcs = [{ ...state.ship.npcs[0]!, undead: 'roaming' as const }]
    const ship = { ...state.ship, npcs }
    rerender(<DeckMap state={{ ...state, ship }} visited={visited} />)
    expect(screen.getByText('Satisfied guest')).toBeInTheDocument()
  })

  it('should draw a room that comes to light while the map is open', () => {
    const visited = new Set<string>()
    const { rerender } = render(<DeckMap state={state} visited={visited} />)
    expect(drawMap).toHaveBeenCalledTimes(1)
    visited.add(buffet.id)
    rerender(<DeckMap state={{ ...state }} visited={visited} />)
    expect(drawMap).toHaveBeenCalledTimes(2)
    expect(screen.getByText('Buffet')).toBeInTheDocument()
  })
})
