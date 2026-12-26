import { fireEvent, render, screen } from '@testing-library/react'
import { Tips } from './tips'

const tip = { id: 'x', text: 'Drink something.', isDue: () => true }

describe('components/play/tips', () => {
  it('should be there before it has anything to say', () => {
    const { rerender } = render(<Tips onMore={jest.fn()} />)
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()
    rerender(<Tips tip={{ ...tip, panel: 'health' }} onMore={jest.fn()} />)
    expect(screen.getByRole('status')).toBe(status)
    expect(status).toHaveTextContent('Drink something.')
  })

  it.each([
    ['health', 'More (H)'],
    ['bag', 'More (B)'],
  ] as const)('should lead to more about %s', (panel, name) => {
    const onMore = jest.fn()
    render(<Tips tip={{ ...tip, panel }} onMore={onMore} />)
    fireEvent.click(screen.getByRole('button', { name }))
    expect(onMore).toHaveBeenCalledWith(panel)
  })
})
