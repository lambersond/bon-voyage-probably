import { render, screen } from '@testing-library/react'
import { AchievementBadge } from './achievement-badge'

const achievement = {
  id: 'helm',
  name: 'Hands on the wheel',
  description: 'Steer the ship.',
  secret: false,
}

describe('components/achievement-badge', () => {
  it('should keep a secret until it is earned', () => {
    const secret = { ...achievement, secret: true }
    const { rerender, container } = render(
      <AchievementBadge achievement={secret} unlocked={false} />,
    )
    expect(container.innerHTML).not.toMatch(/wheel|Steer/)
    expect(screen.getByText('Secret')).toBeInTheDocument()

    rerender(<AchievementBadge achievement={secret} unlocked />)
    expect(screen.getByText('Hands on the wheel')).toBeInTheDocument()
  })

  it('should say when it was unlocked, unless there is no room', () => {
    const { rerender } = render(
      <AchievementBadge achievement={achievement} unlocked when='1 May 2030' />,
    )
    expect(screen.getByText('1 May 2030')).toBeInTheDocument()

    rerender(<AchievementBadge achievement={achievement} unlocked={false} />)
    expect(screen.getByText('Locked')).toBeInTheDocument()

    rerender(<AchievementBadge achievement={achievement} unlocked compact />)
    expect(screen.queryByText('Unlocked')).not.toBeInTheDocument()
  })
})
