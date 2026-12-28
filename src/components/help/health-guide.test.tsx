import { render, screen } from '@testing-library/react'
import { HealthGuide } from './health-guide'

describe('components/help/health-guide', () => {
  it('should say what each remedy costs and does, as the rules have it', () => {
    render(<HealthGuide />)
    const rows = screen.getAllByRole('row').map(row => row.textContent)
    expect(rows).toContain('Water fountain2 minutes, +35 water')
    expect(rows).toContain('Water at the bar$4, 2 minutes, +40 water')
    expect(rows).toContain('Nap in your cabin60 minutes, +15 health')
  })

  it('should tell when water helps and when it is missing', () => {
    const { container } = render(<HealthGuide />)
    expect(container).toHaveTextContent('from 11:00 AM to 4:00 PM')
    expect(container).toHaveTextContent(
      'With 50 or more, your health comes back by itself',
    )
    expect(container).toHaveTextContent('Below 15 you lose health')
  })

  it('should tell what to do about an illness', () => {
    const { container } = render(<HealthGuide />)
    expect(container).toHaveTextContent(
      'Norovirus lasts 6 hours and costs you 1 health every 5 minutes.',
    )
    expect(container).toHaveTextContent('Food poisoning lasts 90 minutes')
    expect(container).toHaveTextContent("your health won't come back by itself")
  })

  it('should tell how to live with zombies', () => {
    const { container } = render(<HealthGuide />)
    expect(container).toHaveTextContent('one step for every 2 of yours')
    expect(container).toHaveTextContent('You have at least 60 minutes to pay')
    expect(container).toHaveTextContent(
      "For $10, the bar prints everybody's final bill",
    )
  })
})
