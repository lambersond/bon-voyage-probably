import { render, screen } from '@testing-library/react'
import { TopBar } from './top-bar'
import { awake, visit } from '@/test-utils/player'

describe('components/play/top-bar', () => {
  it('should count what is still open on the list, favors too', () => {
    const p = awake('deck')
    visit(p, p.props('noticeBoard'))
    const goals = p.state.goals.filter(({ status }) => status === 'open')
    render(
      <TopBar
        state={p.state}
        unranked={false}
        onPause={jest.fn()}
        onMap={jest.fn()}
        onGoals={jest.fn()}
        onBag={jest.fn()}
        onWait={jest.fn()}
      />,
    )
    // The board says what is lost and what is broken.
    const name = `Your list: ${goals.length + 2}`
    expect(screen.getByRole('button', { name })).toBeInTheDocument()
  })
})
