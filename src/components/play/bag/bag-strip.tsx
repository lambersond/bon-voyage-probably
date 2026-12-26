import { ItemPicture } from '@/components/common/item-picture'
import { ITEMS, type ItemId } from '@/core'

/** The bag at a glance, beside the ship. Opens the whole of it. */
export function BagStrip({
  bag,
  onOpen,
}: Readonly<{ bag: ItemId[]; onOpen: () => void }>) {
  const names = bag.map(id => ITEMS[id].name).join(', ')
  return (
    <button
      type='button'
      title='Your bag (B)'
      onClick={onOpen}
      className='play-bag flex flex-wrap items-center gap-x-1.5 gap-y-1 bg-navy px-3 py-2 text-left hover:bg-slate'
    >
      <span className='pixel-label mr-1 pt-0.5 text-sun'>Your bag</span>
      <span className='sr-only'>: {names || 'empty'}</span>
      {bag.length === 0 && (
        <span aria-hidden className='text-sm text-silver'>
          Empty
        </span>
      )}
      {bag.map(id => (
        <ItemPicture key={id} id={id} scale={2} className='pop' />
      ))}
    </button>
  )
}
