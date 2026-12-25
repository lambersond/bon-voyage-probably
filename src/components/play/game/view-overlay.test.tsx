import { render, screen } from '@testing-library/react'
import { ViewOverlay } from './view-overlay'
import { createGame } from '@/core'
import { restingSession } from '@/test-utils/client/sessions'

describe('components/play/game/view-overlay', () => {
  it('should say what is in the picture of an incident', () => {
    const dialogue = {
      incident: 'iceberg' as const,
      pages: ['One.'],
      page: 0,
      choices: [],
    }
    const state = { ...createGame('deck'), dialogue }
    render(<ViewOverlay state={state} isReady />)
    expect(
      screen.getByRole('img', { name: 'An iceberg beside the ship.' }),
    ).toBeInTheDocument()
  })

  it('should count down when something is urgent', () => {
    const urgent = { label: 'Get to a toilet', minutesLeft: 7 }
    const state = { ...createGame('deck'), dialogue: undefined, urgent }
    render(<ViewOverlay state={state} isReady />)
    expect(screen.getByRole('alert')).toHaveTextContent('Get to a toilet')
    expect(screen.getByText('7 min')).toBeInTheDocument()
  })

  it('should say how long the player has rested, or how far they are', () => {
    const state = restingSession().getState()
    const pastime = { ...state.pastime!, minutes: 12 }
    const { rerender } = render(
      <ViewOverlay state={{ ...state, pastime }} isReady />,
    )
    expect(screen.getByText('Leaning on the railing')).toBeInTheDocument()
    expect(screen.getByText('12 min')).toBeInTheDocument()
    expect(screen.getByText('Step back')).toBeInTheDocument()

    const goal = { done: 15, of: 30 }
    rerender(
      <ViewOverlay
        state={{ ...state, pastime: { ...pastime, goal } }}
        isReady
      />,
    )
    expect(screen.getByText('15 of 30 min')).toBeInTheDocument()
    // Read out, it would speak every second.
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
