import type { Deck } from '@/core'

/** One button for each deck, from the top of the ship down. */
export const DeckPicker = ({
  decks,
  shown,
  here,
  goal,
  onPick,
}: Readonly<{
  decks: readonly Deck[]
  shown: Deck
  /** The deck that the player is on. */
  here: Deck
  /** The deck where the arrow leads, if anywhere. Its plan says so itself. */
  goal?: Deck
  onPick: (deck: Deck) => void
}>) => (
  <div role='group' aria-label='Decks' className='mb-3 flex flex-wrap gap-2'>
    {decks.map(deck => (
      <button
        key={deck.number}
        type='button'
        aria-pressed={deck === shown}
        onClick={() => onPick(deck)}
        className={`btn btn-small ${deck === shown ? '' : 'btn-paper'}`}
      >
        Deck {deck.number}
        {deck === here && <span className='sr-only'>, you are here</span>}
        {deck === goal && deck !== shown && (
          <span className='ml-1.5 bg-coral px-1 pt-1 pb-0.5 text-white'>
            GO
          </span>
        )}
      </button>
    ))}
  </div>
)
