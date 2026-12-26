import clsx from 'clsx'
import { ItemPicture } from '@/components/common/item-picture'
import { Person } from '@/components/common/person'
import { PropPicture } from '@/components/common/prop-picture'
import { Sprite } from '@/components/common/sprite'
import {
  GUEST_RELATIONS,
  isZombie,
  ITEMS,
  NOTICE_BOARD,
  SHIP_SPEAKERS,
  TOWEL_ANIMAL,
  TWO_OF_THE_CREW,
  type GameState,
  type PropKind,
  type SpriteKind,
} from '@/core'
import { emoteFrame, ITEM_IDS, SHEETS } from '@/game/atlas'

/** Speakers that are not on the map, and things that seem to talk. */
const OFFICES = new Set([GUEST_RELATIONS, TWO_OF_THE_CREW])
const THINGS = new Map<string, PropKind>([
  [NOTICE_BOARD, 'noticeBoard'],
  [TOWEL_ANIMAL, 'towelAnimal'],
])

const Megaphone = () => (
  <svg
    viewBox='0 0 16 14'
    className='h-14 w-16'
    shapeRendering='crispEdges'
    aria-hidden
  >
    <path
      fill='#1c1a33'
      d='M10 0h2v1h1v10h-1v1h-2v-1H9v-1H7V9H6v4H5v1H3v-1H2V9H1V8H0V4h1V3h6V2h2V1h1z'
    />
    <path fill='#d93747' d='M1 4h6v4H1zM3 9h2v4H3z' />
    <path fill='#fbfaf0' d='M7 3h2V2h1v8H9V9H7z' />
    <path fill='#fbd24e' d='M10 1h2v10h-2z' />
    <path fill='#1c1a33' d='M14 3h2v1h-2zM14 6h2v1h-2zM14 9h2v1h-2z' />
  </svg>
)

/** What a speaker looks like, if anyone can see them. */
const lookOf = (
  speaker: string | undefined,
  { conditions, ship }: GameState,
): { sprite: SpriteKind; isZombie?: boolean } | undefined => {
  if (speaker === undefined) {
    return { sprite: 'player', isZombie: conditions.includes('bitten') }
  }
  const npc = ship.npcs.find(({ name }) => name === speaker)
  if (npc) return { sprite: npc.sprite, isZombie: isZombie(npc) }
  return OFFICES.has(speaker) ? { sprite: 'officer' } : undefined
}

/** Who is talking. Without a speaker, the player is thinking. */
export function Portrait({
  speaker,
  state,
}: Readonly<{ speaker?: string; state: GameState }>) {
  if (speaker === SHIP_SPEAKERS) return <Megaphone />
  const thing = speaker === undefined ? undefined : THINGS.get(speaker)
  if (thing) return <PropPicture kind={thing} scale={3} />
  const found = ITEM_IDS.find(id => ITEMS[id].name === speaker)
  if (found) return <ItemPicture id={found} scale={3} />

  const known = lookOf(speaker, state)
  const look = known ?? { sprite: 'passengerA' }
  // Someone we cannot see is only a shape, never the face of a passenger.
  const shade = known ? undefined : 'brightness-0 opacity-60'
  return (
    <span className='relative'>
      <Person {...look} scale={3} className={clsx('roomy:hidden', shade)} />
      <Person {...look} scale={4} className={clsx('cramped:hidden', shade)} />
      {speaker === undefined && (
        <Sprite
          sheet={SHEETS.emotes}
          frame={emoteFrame('question')}
          scale={2}
          className='absolute -top-5 -right-3'
        />
      )}
    </span>
  )
}
