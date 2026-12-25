import { Icon } from '@/components/common/icon'
import { formatClock, roomAt, waitMinutes, type GameState } from '@/core'

export function TopBar({
  state,
  unranked,
  onPause,
  onMap,
  onGoals,
  onWait,
}: Readonly<{
  state: GameState
  unranked: boolean
  onPause: () => void
  onMap: () => void
  onGoals: () => void
  onWait: () => void
}>) {
  const { ship, player, clock, goals } = state
  const room = roomAt(ship, player.x, player.y)
  const minutes = waitMinutes(state)
  const left = goals.filter(goal => goal.status === 'open').length
  return (
    <header className='play-top flex flex-wrap items-center justify-end gap-2 max-sm:gap-1.5 sideways:grid sideways:grid-cols-2 sideways:content-start sideways:gap-1'>
      <button
        type='button'
        onClick={onPause}
        className='btn btn-small sideways:order-1'
      >
        Menu
      </button>
      <p className='flex items-center gap-2 bg-navy py-1.5 pr-3 pl-2 max-md:mr-auto max-sm:gap-1 max-sm:pr-1.5 max-sm:pl-1.5 sideways:col-span-2 sideways:mr-0'>
        <span className='flex max-[389px]:hidden'>
          <Icon name='clock' />
        </span>
        {/* Always as wide as "12:00 PM", or the bar would jump at ten. */}
        <span className='font-pixel min-w-[8em] pt-1 text-center text-xs whitespace-nowrap text-sun'>
          {formatClock(clock)}
        </span>
      </p>
      <p className='pixel-label min-w-0 flex-1 truncate py-1 text-paper max-md:hidden sideways:hidden'>
        {room?.name ?? 'Doorway'}
        <span className='text-silver max-[900px]:hidden'>, {ship.name}</span>
      </p>
      {unranked && (
        <span className='pixel-label bg-tang px-2 pt-1.5 pb-1 text-ink max-sm:hidden sideways:hidden'>
          Not ranked
        </span>
      )}
      <button
        type='button'
        onClick={onWait}
        className='btn btn-paper btn-small pointer-coarse:hidden sideways:order-3 sideways:col-span-2'
        title={
          minutes === 1 ? 'Let a minute pass (R)' : 'Let five minutes pass (R)'
        }
      >
        Wait {minutes} min
      </button>
      <button
        type='button'
        onClick={onGoals}
        className='btn btn-paper btn-small only-small whitespace-nowrap sideways:order-3 sideways:col-span-2'
        title='Your list (L)'
      >
        List: {left}
      </button>
      <button
        type='button'
        onClick={onMap}
        className='btn btn-paper btn-small sideways:order-2'
        title='Deck map (M)'
      >
        Map
      </button>
    </header>
  )
}
