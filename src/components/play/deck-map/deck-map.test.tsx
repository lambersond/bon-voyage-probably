import { fireEvent, render, screen } from '@testing-library/react'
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
    expect(screen.getByText('Buffet, not seen yet')).toBeInTheDocument()
    expect(screen.getByText('Pool')).toBeInTheDocument()
    expect(screen.getByText('Gift shop, not seen yet')).toBeInTheDocument()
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

  it('should show the deck of the player first, and others on request', () => {
    const [here, below] = state.ship.decks
    const target = { x: 5, y: below!.y + 5 }
    render(<DeckMap state={state} visited={new Set()} target={target} />)
    const plan = `of the ${state.ship.name}`
    expect(
      screen.getByRole('img', { name: `Plan of deck ${here!.number} ${plan}` }),
    ).toHaveTextContent('YOU')
    expect(screen.getAllByText('GO')).toHaveLength(1)

    fireEvent.click(
      screen.getByRole('button', { name: `Deck ${below!.number} GO` }),
    )
    expect(
      screen.getByRole('img', {
        name: `Plan of deck ${below!.number} ${plan}`,
      }),
    ).toHaveTextContent('GO')
    expect(screen.queryByText('YOU')).not.toBeInTheDocument()
    expect(screen.queryByText(/^Buffet/)).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /you are here$/ }),
    ).toHaveAttribute('aria-pressed', 'false')
    const drawn = jest.mocked(drawMap).mock.calls.map(call => call[2])
    expect(drawn).toEqual([here, below])
  })

  it('should follow the player who was on the stairs when it opened', () => {
    const { rerender } = render(<DeckMap state={state} visited={new Set()} />)
    const { player, ship } = state
    const { to } = ship.stairs[0]!
    const down = { ...state, player: { ...player, ...to } }
    rerender(<DeckMap state={down} visited={new Set()} />)
    const { number, y, h } = ship.decks[1]!
    const plan = `Plan of deck ${number} of the ${ship.name}`
    expect(screen.getByRole('img', { name: plan })).toHaveTextContent('YOU')
    const you = screen.getByText('YOU').parentElement!
    const top = Number.parseFloat(you.style.top)
    expect(top).toBeCloseTo(((to.y + 0.6 - y) / h) * 100)
  })
})
