import { FLOORS, LOCKED, purposeOf, UNKNOWN, ZOMBIE } from './constants'
import { Icon } from '@/components/common/icon'
import { PALETTE, type IconName } from '@/game/atlas'
import type { Room } from '@/core'

const Marked = ({
  color,
  children,
}: Readonly<{ color: string; children: string }>) => (
  <li className='flex items-center gap-2.5'>
    <span
      aria-hidden
      className='size-5 flex-none border-4 border-ink'
      style={{ background: color }}
    />
    <span className='text-sm leading-tight font-bold'>{children}</span>
  </li>
)

const Pictured = ({
  icon,
  children,
}: Readonly<{ icon: IconName; children: string }>) => (
  <li className='flex items-center gap-2.5'>
    <span className='grid size-5 flex-none place-items-center bg-ink'>
      <Icon name={icon} />
    </span>
    <span className='text-sm leading-tight font-bold'>{children}</span>
  </li>
)

export function MapLegend({
  rooms,
  visited,
  hasZombies,
}: Readonly<{
  /** In the order of their numbers on the plan. */
  rooms: Room[]
  visited: ReadonlySet<string>
  hasZombies: boolean
}>) {
  /** The pool is in the open, for all to see. */
  const isSeen = ({ id, kind }: Room) => kind === 'pool' || visited.has(id)
  const colorOf = (room: Room) => {
    if (room.kind === 'pool') return PALETTE.t
    return isSeen(room) ? FLOORS[room.kind] : UNKNOWN
  }
  return (
    <ol className='mt-5 grid min-w-0 flex-1 grid-cols-1 content-start gap-x-6 gap-y-2 min-[420px]:max-[719px]:grid-cols-2 min-[720px]:mt-0'>
      {rooms.map((room, i) => (
        <li key={room.id} className='flex items-center gap-2.5'>
          <span className='font-pixel grid size-5 flex-none place-items-center bg-ink pt-0.5 text-[0.625rem] leading-none text-paper'>
            {i + 1}
          </span>
          <span
            aria-hidden
            className='size-4 flex-none border-2 border-ink'
            style={{ background: colorOf(room) }}
          />
          <span className='min-w-0 text-sm leading-tight'>
            <span className='block font-bold'>{room.name}</span>
            <span className='text-slate'>
              {purposeOf(room)}
              {!isSeen(room) && ', not seen yet'}
            </span>
          </span>
        </li>
      ))}
      <Pictured icon='hydration'>Drinking water, free</Pictured>
      <Pictured icon='stairs'>Stairs</Pictured>
      <Marked color={LOCKED}>Locked door</Marked>
      {hasZombies && <Marked color={ZOMBIE}>Satisfied guest</Marked>}
    </ol>
  )
}
