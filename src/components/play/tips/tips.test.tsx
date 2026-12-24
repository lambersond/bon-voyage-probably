import { fireEvent, render, screen } from '@testing-library/react'
import { Tips } from './tips'

describe('components/play/tips', () => {
  it('should be there before it has anything to say', () => {
    const { rerender } = render(<Tips onMore={jest.fn()} />)
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()
    rerender(<Tips text='Drink something.' onMore={jest.fn()} />)
    expect(screen.getByRole('status')).toBe(status)
    expect(status).toHaveTextContent('Drink something.')
  })

  it('should lead to the whole guide', () => {
    const onMore = jest.fn()
    render(<Tips text='Drink something.' onMore={onMore} />)
    fireEvent.click(screen.getByRole('button', { name: /More/ }))
    expect(onMore).toHaveBeenCalledTimes(1)
  })
})
