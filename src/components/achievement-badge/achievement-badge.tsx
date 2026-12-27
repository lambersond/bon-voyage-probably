import clsx from 'clsx'
import { Icon } from '../common/icon'
import { ItemPicture } from '../common/item-picture'
import { Person } from '../common/person'
import { PropPicture } from '../common/prop-picture'
import { TOWEL } from '@/game/atlas'
import type { AchievementDef, ItemId, PropKind } from '@/core/types'
import type { ReactNode } from 'react'

const prop = (kind: PropKind, variant = 0) => (
  <PropPicture kind={kind} variant={variant} scale={2} />
)
const item = (id: ItemId) => <ItemPicture id={id} scale={3} />

/** What each badge shows, by achievement id. */
const PICTURES: Record<string, ReactNode> = {
  survivor: prop('bed'),
  refundDenied: prop('lifeRing'),
  activities: prop('noticeBoard'),
  overbooked: prop('stage'),
  intern: item('wrench'),
  soap: prop('sink'),
  moist: prop('waterFountain'),
  muster: prop('lifeboat'),
  sniff: prop('buffetCounter', 1),
  mingler: <Person sprite='passengerA' scale={2} />,
  model: <Person sprite='officer' scale={2} />,
  review: prop('washer'),
  employee: prop('rota'),
  fork: item('fork'),
  pockets: <Icon name='bag' scale={3} />,
  broke: <Icon name='money' scale={3} />,
  killjoy: <Person sprite='passengerB' scale={2} isZombie />,
  eventful: prop('wardrobe'),
  rocks: prop('iceChunk'),
  frontRow: <Icon name='hydration' scale={3} />,
  botanist: prop('plant'),
  chairs: prop('deckChair'),
  towels: prop('towelAnimal', TOWEL.watching),
  helm: prop('helm'),
  inspection: item('keys'),
  witness: prop('crate'),
  clean: item('cleanTowel'),
  retail: <Person sprite='player' scale={2} isZombie />,
}

export function AchievementBadge({
  achievement: { id, name, description, secret },
  unlocked,
  when,
  compact = false,
}: Readonly<{
  achievement: AchievementDef
  unlocked: boolean
  when?: string
  /** Leaves out the line about being unlocked. */
  compact?: boolean
}>) {
  const hidden = secret && !unlocked
  const wonBackdrop = secret ? 'bg-plum' : 'bg-pool'
  return (
    <div className='flex items-center gap-4'>
      <span
        className={clsx(
          'grid size-20 flex-none place-items-center overflow-hidden border-4 border-ink',
          unlocked ? wonBackdrop : 'bg-silver',
        )}
      >
        {hidden ? (
          <span aria-hidden className='font-pixel text-2xl text-slate'>
            ?
          </span>
        ) : (
          <span
            className={clsx(
              'grid place-items-center',
              !unlocked && 'opacity-55 brightness-0',
            )}
          >
            {PICTURES[id] ?? prop('crate')}
          </span>
        )}
      </span>
      <span className='min-w-0'>
        <span className='block leading-tight font-bold'>
          {hidden ? 'Secret' : name}
        </span>
        <span className='mt-0.5 block text-sm leading-snug'>
          {hidden ? 'You will know it when it happens.' : description}
        </span>
        {!compact && (
          <span
            className={clsx(
              'pixel-label mt-1.5 block',
              unlocked ? 'text-leaf' : 'text-slate',
            )}
          >
            {unlocked ? (when ?? 'Unlocked') : 'Locked'}
          </span>
        )}
      </span>
    </div>
  )
}
