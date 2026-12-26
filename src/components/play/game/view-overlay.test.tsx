import { render, screen } from '@testing-library/react'
import { ViewOverlay } from './view-overlay'
import { createGame, favorViews, goalPlace, type GameState } from '@/core'
import { restingSession } from '@/test-utils/client/sessions'
import { awake, visit } from '@/test-utils/player'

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

  it('should name what the player is led to, unless more is going on', () => {
    const state = { ...createGame('deck'), dialogue: undefined }
    const goal = { ...state.goals[0]!, opensAt: state.clock + 60 }
    const show = (now: GameState, picked?: string) => (
      <ViewOverlay state={{ ...now, goals: [goal] }} isReady picked={picked} />
    )
    const { rerender } = render(show(state))
    expect(screen.queryByText(goal.label)).not.toBeInTheDocument()

    rerender(show(state, goal.id))
    expect(screen.getByText(goal.label)).toBeInTheDocument()
    expect(screen.getByText('from 9:00 AM')).toBeInTheDocument()
    rerender(show({ ...state, clock: goal.opensAt }, goal.id))
    expect(screen.getByText('now')).toBeInTheDocument()

    const { dialogue } = createGame('deck')
    const { pastime } = restingSession().getState()
    const urgent = { label: 'Get to a toilet', minutesLeft: 7 }
    for (const more of [{ dialogue }, { pastime }, { urgent }]) {
      rerender(show({ ...state, ...more }, goal.id))
      expect(screen.queryByText(goal.label)).not.toBeInTheDocument()
    }
  })

  it.each(['done', 'missed'] as const)(
    'should not name a goal any more that is %s',
    status => {
      const state = { ...createGame('deck'), dialogue: undefined }
      const goal = { ...state.goals[0]!, status }
      render(
        <ViewOverlay
          state={{ ...state, goals: [goal] }}
          isReady
          picked={goal.id}
        />,
      )
      expect(screen.queryByText(goal.label)).not.toBeInTheDocument()
    },
  )

  it('should name a favor, too, and say when it is time to look around', () => {
    const p = awake('deck')
    visit(p, p.props('noticeBoard'))
    const [{ id, label } = { id: '', label: '' }] = favorViews(p.state)
    const show = (state: GameState) => (
      <ViewOverlay state={state} isReady picked={id} />
    )
    const { rerender } = render(show(p.state))
    expect(screen.getByText(label)).toBeInTheDocument()
    expect(screen.queryByText('look around')).not.toBeInTheDocument()

    const player = { ...p.state.player, ...goalPlace(p.state, id) }
    rerender(show({ ...p.state, player }))
    expect(screen.getByText(label)).toBeInTheDocument()
    expect(screen.getByText('look around')).toBeInTheDocument()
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
