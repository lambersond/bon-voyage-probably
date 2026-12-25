import { fireEvent, render, screen } from '@testing-library/react'
import { GoalList } from './goal-list'

describe('components/play/goal-list', () => {
  it('should say in words how each goal stands', () => {
    const goal = { hint: 'Encore Hall', points: 150, opensAt: 840 }
    render(
      <GoalList
        goals={[
          { ...goal, id: 'a', label: 'See the matinee', status: 'open' },
          { ...goal, id: 'b', label: 'Sing', status: 'done' },
          { ...goal, id: 'c', label: 'Win trivia', status: 'missed' },
        ]}
        onPick={jest.fn()}
      />,
    )
    const [open, done, missed] = screen.getAllByRole('listitem')
    expect(open).toHaveTextContent('See the matinee. Still open. Encore Hall')
    expect(done).toHaveTextContent('Sing. Done. Done, 150 points')
    expect(missed).toHaveTextContent('Win trivia. Missed. Missed')
  })

  it('should mark what can be done now', () => {
    const goal = { hint: 'Here', points: 1, status: 'open' } as const
    render(
      <GoalList
        clock={840}
        goals={[
          { ...goal, id: 'a', label: 'See the matinee', opensAt: 840 },
          { ...goal, id: 'b', label: 'Sing', opensAt: 841 },
        ]}
        onPick={jest.fn()}
      />,
    )
    const [now, later] = screen.getAllByRole('listitem')
    expect(now).toHaveTextContent('Now: Here')
    expect(later).not.toHaveTextContent('Now')
  })

  it('should let the player pick any goal that is still open', () => {
    const goal = { hint: '', points: 1, opensAt: 840 }
    const onPick = jest.fn()
    render(
      <GoalList
        goals={[
          { ...goal, id: 'a', label: 'See the matinee', status: 'open' },
          { ...goal, id: 'b', label: 'Sing', status: 'open' },
          { ...goal, id: 'c', label: 'Win trivia', status: 'done' },
        ]}
        picked='b'
        onPick={onPick}
      />,
    )
    const [matinee, song, ...others] = screen.getAllByRole('button')
    expect(others).toEqual([])
    expect(matinee).toHaveAttribute('aria-pressed', 'false')
    expect(song).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(matinee!)
    expect(onPick).toHaveBeenCalledWith('a')
  })

  it('should not offer to lead anywhere once nothing is open', () => {
    const goal = { hint: '', points: 1, opensAt: 840 }
    const props = { onPick: jest.fn() }
    const song = { ...goal, id: 'a', label: 'Sing' }
    const { rerender } = render(
      <GoalList {...props} goals={[{ ...song, status: 'open' }]} />,
    )
    expect(screen.getByText(/be led to it/)).toBeVisible()
    rerender(<GoalList {...props} goals={[{ ...song, status: 'done' }]} />)
    expect(screen.queryByText(/be led to it/)).toBeNull()
  })
})
