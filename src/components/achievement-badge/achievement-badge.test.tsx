import { render, screen } from '@testing-library/react'
import { AchievementBadge } from './achievement-badge'
import { ACHIEVEMENTS } from '@/core'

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

  // One that is left out shows a crate, like the one about the boxes.
  it('should have a picture of its own for each', () => {
    const looks = ACHIEVEMENTS.map(({ id }) => {
      const { container } = render(
        <AchievementBadge achievement={{ ...achievement, id }} unlocked />,
      )
      return container.innerHTML
    })
    expect(new Set(looks).size).toBe(ACHIEVEMENTS.length)
  })

  it('should say when it was unlocked, unless there is no room', () => {
    const { rerender } = render(
      <AchievementBadge
        achievement={achievement}
        unlocked
        when='May 1, 2030'
      />,
    )
    expect(screen.getByText('May 1, 2030')).toBeInTheDocument()

    rerender(<AchievementBadge achievement={achievement} unlocked={false} />)
    expect(screen.getByText('Locked')).toBeInTheDocument()

    rerender(<AchievementBadge achievement={achievement} unlocked compact />)
    expect(screen.queryByText('Unlocked')).not.toBeInTheDocument()
  })
})
