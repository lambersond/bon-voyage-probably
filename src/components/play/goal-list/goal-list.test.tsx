import { fireEvent, render, screen } from '@testing-library/react'
import { GoalList } from './goal-list'

describe('components/play/goal-list', () => {
  it('should say in words how each goal stands, open ones first', () => {
    const goal = { hint: 'Encore Hall', points: 150, opensAt: 840 }
    render(
      <GoalList
        goals={[
          { ...goal, id: 'b', label: 'Sing', status: 'done' },
          { ...goal, id: 'c', label: 'Win trivia', status: 'missed' },
          { ...goal, id: 'a', label: 'See the matinee', status: 'open' },
        ]}
        favors={[]}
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
        favors={[]}
        onPick={jest.fn()}
      />,
    )
    const [now, later] = screen.getAllByRole('listitem')
    expect(now).toHaveTextContent('Now: Here')
    expect(later).not.toHaveTextContent('Now')
  })

  it('should put the way home above everything else', () => {
    const goal = { hint: 'Here', points: 1, status: 'open' } as const
    const onPick = jest.fn()
    render(
      <GoalList
        clock={540}
        home={{ ...goal, id: 'home', label: 'Your cabin', opensAt: 480 }}
        goals={[{ ...goal, id: 'a', label: 'Sing', opensAt: 840 }]}
        favors={[{ ...goal, id: 'x', label: 'Fix it', opensAt: 480 }]}
        onPick={onPick}
      />,
    )
    const [first] = screen.getAllByRole('button')
    expect(first).toHaveTextContent('Your cabin. Still open. Here')
    fireEvent.click(first!)
    expect(onPick).toHaveBeenCalledWith('home')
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
        favors={[]}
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
    const props = { favors: [], onPick: jest.fn() }
    const song = { ...goal, id: 'a', label: 'Sing' }
    const { rerender } = render(
      <GoalList {...props} goals={[{ ...song, status: 'open' }]} />,
    )
    expect(screen.getByText(/be led to it/)).toBeVisible()
    rerender(<GoalList {...props} goals={[{ ...song, status: 'done' }]} />)
    expect(screen.queryByText(/be led to it/)).toBeNull()
  })

  it('should put favors first, which have no hours, until they are done', () => {
    const goal = { points: 1, status: 'open', opensAt: 480 } as const
    const onPick = jest.fn()
    render(
      <GoalList
        clock={540}
        favors={[
          { ...goal, id: 'y', label: 'Gifts', hint: '', status: 'done' },
          { ...goal, id: 'x', label: 'Fix it', hint: 'Find tape' },
        ]}
        goals={[{ ...goal, id: 'a', label: 'Sing', hint: 'Encore Hall' }]}
        onPick={onPick}
      />,
    )
    const [favor, song, gifts] = screen.getAllByRole('listitem')
    expect(favor).toHaveTextContent('Fix it. Still open. Find tape')
    expect(song).toHaveTextContent('Sing. Still open. Now: Encore Hall')
    const headings = screen.getAllByRole('heading').map(h => h.textContent)
    expect(gifts).toHaveTextContent('Gifts. Done.')
    expect(headings).toEqual(['Favors', 'Goals', 'Favors done'])
    fireEvent.click(screen.getByRole('button', { name: /Fix it/ }))
    expect(onPick).toHaveBeenCalledWith('x')
  })
})
