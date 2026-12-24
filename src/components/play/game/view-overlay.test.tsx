import { render, screen } from '@testing-library/react'
import { lightAt } from './utils'
import { ViewOverlay } from './view-overlay'
import { createGame, type IncidentId } from '@/core'
import { restingSession } from '@/test-utils/client/sessions'

const EVENING = 21 * 60

/** The frame of the picture that goes with an incident. */
const showScene = (incident: IncidentId, clock: number) => {
  const dialogue = { incident, pages: ['One.', 'Two.'], page: 0, choices: [] }
  const state = { ...createGame('deck'), clock, dialogue }
  render(<ViewOverlay state={state} isReady />)
  return screen.getByRole('img').parentElement
}

describe('components/play/game/view-overlay', () => {
  it('should show the iceberg in the light of the hour', () => {
    expect(showScene('iceberg', EVENING)).toHaveStyle({
      background: lightAt(EVENING),
    })
  })

  it('should leave a picture alone that has its own light', () => {
    expect(showScene('rogueWave', EVENING)).not.toHaveAttribute('style')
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
