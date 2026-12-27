import { fireEvent, render, screen } from '@testing-library/react'
import { DeckSign } from './deck-sign'
import { createGame } from '@/core'

const { decks } = createGame('deck').ship
const guests = decks.find(({ number }) => number === 10)!
const crew = decks.find(({ number }) => number === 11)!

describe('components/play/game/deck-sign', () => {
  it('should name each deck once, when the player comes to it', () => {
    const { rerender } = render(<DeckSign deck={guests} />)
    const sign = screen.getByText(guests.name)
    expect(sign).toHaveTextContent('Deck 10: Guest Cabins')
    fireEvent.animationEnd(sign)
    rerender(<DeckSign deck={guests} />)
    expect(screen.queryByText(guests.name)).not.toBeInTheDocument()

    rerender(<DeckSign deck={crew} />)
    expect(screen.getByText(crew.name)).toBeInTheDocument()
    rerender(<DeckSign deck={guests} />)
    expect(screen.getByText(guests.name)).toBeInTheDocument()
  })

  it('should say where the restricted area is', () => {
    const { rerender } = render(<DeckSign deck={guests} />)
    expect(screen.queryByText('Restricted area')).not.toBeInTheDocument()
    rerender(<DeckSign deck={crew} />)
    expect(screen.getByText('Restricted area')).toBeInTheDocument()
  })
})
