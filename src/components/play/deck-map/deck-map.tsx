'use client'

import { useEffect, useRef } from 'react'
import { LISTED, PX } from './constants'
import { drawMap } from './draw-map'
import { MapLegend } from './map-legend'
import { isZombie, type GameState, type Spot } from '@/core'

export function DeckMap({
  state,
  target,
  visited,
}: Readonly<{
  state: GameState
  /** Where the arrow leads. */
  target?: Spot
  /** Ids of the rooms the player has been in or looked into. */
  visited: ReadonlySet<string>
}>) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { ship, player } = state
  const { width, height, rooms, npcs } = ship
  const listed = LISTED.flatMap(kind =>
    rooms.filter(room => room.kind === kind),
  )

  useEffect(() => {
    const pen = ref.current?.getContext('2d')
    if (pen) drawMap(pen, ship, visited)
    // The set stays the same one while it grows.
  }, [ship, visited, visited.size])

  const place = (x: number, y: number) => ({
    left: `${(x / width) * 100}%`,
    top: `${(y / height) * 100}%`,
  })

  return (
    <div className='gap-5 min-[720px]:flex'>
      <div
        className='relative mx-auto bg-deep min-[720px]:sticky min-[720px]:top-0 min-[720px]:flex-none min-[720px]:self-start'
        // Never higher than the window, so the whole ship shows at once.
        style={{
          width: `min(100%, 28rem, (100dvh - 9.5rem) * ${width / height})`,
        }}
        role='img'
        aria-label={`Plan of the ${ship.name}`}
      >
        <canvas
          ref={ref}
          width={width * PX}
          height={height * PX}
          className='pixelated block h-auto w-full'
        />
        {listed.map((room, i) => (
          <span
            key={room.id}
            className='outlined font-pixel absolute -translate-1/2 pt-0.5 text-[0.625rem] leading-none text-paper sm:text-sm'
            style={place(room.x + room.w / 2, room.y + room.h / 2)}
          >
            {i + 1}
          </span>
        ))}
        {target && (
          <span
            className='font-pixel blink absolute z-10 -translate-1/2 bg-coral px-1 pt-1 pb-0.5 text-[0.625rem] leading-none text-white'
            style={place(target.x + 0.5, target.y + 0.5)}
          >
            GO
          </span>
        )}
        <span
          className='font-pixel absolute z-20 flex -translate-x-1/2 -translate-y-full flex-col items-center text-[0.625rem] leading-none'
          style={place(player.x + 0.5, player.y + 0.6)}
        >
          <span className='bg-coral px-1.5 pt-1.5 pb-1 text-white shadow-[0_0_0_2px_#fbfaf0]'>
            YOU
          </span>
          <span className='mt-0.5 h-2 w-1.5 bg-coral' />
        </span>
      </div>
      <MapLegend
        rooms={listed}
        visited={visited}
        hasZombies={npcs.some(npc => isZombie(npc))}
      />
    </div>
  )
}
