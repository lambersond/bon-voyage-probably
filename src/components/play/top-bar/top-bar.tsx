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
    <header className='play-top flex items-center gap-2 max-sm:gap-1.5 [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-2 [@media(max-height:500px)]:content-start [@media(max-height:500px)]:gap-1'>
      <button
        type='button'
        onClick={onPause}
        className='btn btn-small [@media(max-height:500px)]:order-1'
      >
        Menu
      </button>
      <p className='flex items-center gap-2 bg-navy py-1.5 pr-3 pl-2 max-sm:mr-auto max-sm:gap-1 max-sm:pr-1.5 max-sm:pl-1.5 [@media(max-height:500px)]:col-span-2'>
        <span className='flex max-[389px]:hidden'>
          <Icon name='clock' />
        </span>
        <span className='font-pixel pt-1 text-xs whitespace-nowrap text-sun'>
          {formatClock(clock)}
        </span>
      </p>
      <p className='pixel-label min-w-0 flex-1 truncate py-1 text-paper max-sm:hidden [@media(max-height:500px)]:hidden'>
        {room?.name ?? 'Doorway'}
        <span className='text-silver max-[900px]:hidden'>, {ship.name}</span>
      </p>
      {unranked && (
        <span className='pixel-label bg-tang px-2 pt-1.5 pb-1 text-ink max-sm:hidden [@media(max-height:500px)]:hidden'>
          Not ranked
        </span>
      )}
      <button
        type='button'
        onClick={onWait}
        className='btn btn-paper btn-small max-md:hidden pointer-coarse:hidden [@media(max-height:500px)]:order-3 [@media(max-height:500px)]:col-span-2'
        title={
          minutes === 1 ? 'Let a minute pass (R)' : 'Let five minutes pass (R)'
        }
      >
        Wait {minutes} min
      </button>
      <button
        type='button'
        onClick={onGoals}
        className='btn btn-paper btn-small only-small whitespace-nowrap [@media(max-height:500px)]:order-3 [@media(max-height:500px)]:col-span-2'
      >
        List: {left}
      </button>
      <button
        type='button'
        onClick={onMap}
        className='btn btn-paper btn-small [@media(max-height:500px)]:order-2'
        title='Deck map (M)'
      >
        Map
      </button>
    </header>
  )
}
