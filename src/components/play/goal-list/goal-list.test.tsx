import { render, screen } from '@testing-library/react'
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
      />,
    )
    const [now, later] = screen.getAllByRole('listitem')
    expect(now).toHaveTextContent('Now: Here')
    expect(later).not.toHaveTextContent('Now')
  })
})
