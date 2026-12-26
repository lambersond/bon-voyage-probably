import { ItemPicture } from '@/components/common/item-picture'
import { ITEMS, likenessOf, noteOf, purposesOf, type GameState } from '@/core'

/** What is in the bag, and what it is good for. */
export function BagList({ state }: Readonly<{ state: GameState }>) {
  const { bag } = state
  if (bag.length === 0) {
    return (
      <p>
        Your bag is empty. Look about: whatever somebody has lost, left or wants
        to sell can end up in here.
      </p>
    )
  }
  return (
    <ul className='flex flex-col gap-3'>
      {bag.map(id => {
        const quality = likenessOf(id)
        return (
          <li key={id} className='flex items-center gap-3'>
            <span className='flex flex-none bg-teak p-1.5'>
              <ItemPicture id={id} scale={2} />
            </span>
            <span className='min-w-0 leading-tight'>
              <span className='font-bold'>{ITEMS[id].name}</span>{' '}
              {quality && (
                <span className='pixel-label bg-sun px-1.5 pt-1 pb-0.5'>
                  {quality}
                </span>
              )}
              <span className='mt-0.5 block text-sm text-slate'>
                {noteOf(state, id)}
              </span>
              {purposesOf(state, id).map(purpose => (
                <span
                  key={purpose}
                  className='mt-0.5 block text-sm font-semibold'
                >
                  On your list: {purpose}
                </span>
              ))}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
