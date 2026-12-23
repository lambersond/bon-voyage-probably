import { FLOORS, PURPOSE } from './constants'
import { Icon } from '@/components/common/icon'
import { PALETTE } from '@/game/atlas'
import type { Room } from '@/core'

export function MapLegend({
  rooms,
  visited,
}: Readonly<{
  /** In the order of their numbers on the plan. */
  rooms: Room[]
  visited: ReadonlySet<string>
}>) {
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
            style={{
              background: room.kind === 'pool' ? PALETTE.t : FLOORS[room.kind],
            }}
          />
          <span className='min-w-0 text-sm leading-tight'>
            <span className='block font-bold'>{room.name}</span>
            <span className='text-slate'>
              {PURPOSE[room.kind]}
              {!visited.has(room.id) && ', not seen'}
            </span>
          </span>
        </li>
      ))}
      <li className='flex items-center gap-2.5'>
        <span className='grid size-5 flex-none place-items-center bg-ink'>
          <Icon name='hydration' />
        </span>
        <span className='text-sm leading-tight font-bold'>
          Drinking water, free
        </span>
      </li>
    </ol>
  )
}
