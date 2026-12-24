import { fireEvent, render, screen } from '@testing-library/react'
import { StatsPanel } from './stats-panel'
import { exploringSession } from '@/test-utils/client/sessions'
import type { GameState } from '@/core'

/** The panel, as it looks after these changes to a new voyage. */
const show = (changes: Partial<GameState>, onHealth = jest.fn()) => {
  const session = exploringSession()
  const state = { ...session.getState(), ...changes }
  render(<StatsPanel session={session} state={state} onHealth={onHealth} />)
  return screen.getByRole('region', { name: 'How you are doing' })
}

describe('components/play/stats-panel', () => {
  it('should name everything that is wrong with the player', () => {
    show({ conditions: ['dark', 'norovirus'] })
    expect(screen.getByText('Norovirus')).toBeInTheDocument()
    expect(screen.getByText('Power cut')).toBeInTheDocument()
  })

  it('should say how many are ill', () => {
    expect(show({ outbreak: 1.4 })).toHaveTextContent('Ill aboard: 1%')
  })

  it('should raise code red when too many are', () => {
    expect(show({ outbreak: 12 })).toHaveTextContent('Code red: 12%')
  })

  it('should explain health on request', () => {
    const onHealth = jest.fn()
    show({}, onHealth)
    fireEvent.click(screen.getByRole('button', { name: /^Health/ }))
    expect(onHealth).toHaveBeenCalledTimes(1)
  })
})
