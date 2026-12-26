import { PROP_H, TILE } from './constants'
import { ITEM_IDS, itemFrame } from './items'
import { JOIN, mask4, mod } from './joins'
import type { PropFrame, PropOptions, PropSpec, PropSpecs } from './types'
import type { Dir, Prop, PropKind } from '@/core/types'

const { N, E, S, W } = JOIN

export const PROP_SPECS: PropSpecs = {
  bed: { joins: 0, variants: 2, anim: 1 },
  wardrobe: { joins: 0, variants: 1, anim: 1 },
  table: { joins: 4, variants: 1, anim: 1 },
  chair: { joins: 0, variants: 4, anim: 1 },
  buffetCounter: { joins: 4, variants: 3, anim: 1 },
  barCounter: { joins: 4, variants: 2, anim: 1 },
  giftCounter: { joins: 4, variants: 3, anim: 1 },
  waterFountain: { joins: 0, variants: 1, anim: 2 },
  sink: { joins: 0, variants: 1, anim: 1 },
  toilet: { joins: 0, variants: 1, anim: 1 },
  deckChair: { joins: 0, variants: 3, anim: 1 },
  lifeRing: { joins: 0, variants: 1, anim: 1 },
  lifeboat: { joins: 2, variants: 1, anim: 1 },
  medCabinet: { joins: 0, variants: 1, anim: 1 },
  medBed: { joins: 0, variants: 1, anim: 1 },
  stage: { joins: 4, variants: 1, anim: 1 },
  plant: { joins: 0, variants: 2, anim: 1 },
  helm: { joins: 0, variants: 1, anim: 1 },
  console: { joins: 4, variants: 1, anim: 2 },
  noticeBoard: { joins: 0, variants: 1, anim: 1 },
  towelAnimal: { joins: 0, variants: 4, anim: 1 },
  crate: { joins: 0, variants: 2, anim: 1 },
  puddle: { joins: 0, variants: 3, anim: 1, flat: true },
  iceChunk: { joins: 0, variants: 2, anim: 1 },
  thing: { joins: 0, variants: ITEM_IDS.length, anim: 2, flat: true },
  portrait: { joins: 0, variants: 2, anim: 1, flat: true },
  hats: { joins: 0, variants: 2, anim: 1, flat: true },
  towels: { joins: 0, variants: 2, anim: 1, flat: true },
  notes: { joins: 0, variants: 2, anim: 1, flat: true },
  bunk: { joins: 0, variants: 2, anim: 1 },
  locker: { joins: 0, variants: 2, anim: 1 },
  rota: { joins: 0, variants: 1, anim: 1 },
  washer: { joins: 2, variants: 1, anim: 2 },
  cart: { joins: 0, variants: 2, anim: 1 },
  shelf: { joins: 2, variants: 3, anim: 1 },
  engine: { joins: 4, variants: 1, anim: 2 },
  boiler: { joins: 0, variants: 1, anim: 2 },
  pump: { joins: 0, variants: 1, anim: 2 },
  controls: { joins: 2, variants: 1, anim: 2 },
  workbench: { joins: 2, variants: 2, anim: 1 },
  barrel: { joins: 0, variants: 2, anim: 1 },
}

/** How many looks the neighbors of a prop can give it. */
const JOIN_COUNT = { 0: 1, 2: 4, 4: 16 } as const

const PROP_BASE = {} as Record<PropKind, number>
let count = 0
for (const k of Object.keys(PROP_SPECS) as PropKind[]) {
  const s = PROP_SPECS[k]
  PROP_BASE[k] = count
  count += JOIN_COUNT[s.joins] * s.variants * s.anim
}
export const PROP_COUNT = count

const joinIndex = ({ joins }: PropSpec, join: number) => {
  if (joins === 4) return join & 15
  if (joins === 2) return (join & E ? 1 : 0) | (join & W ? 2 : 0)
  return 0
}

export const propFrame = (
  kind: PropKind,
  { join = 0, variant = 0, anim = 0 }: PropOptions = {},
): PropFrame => {
  const s = PROP_SPECS[kind]
  const j = joinIndex(s, join)
  const v = mod(variant, s.variants)
  const f = mod(Math.floor(anim), s.anim)
  return {
    frame: PROP_BASE[kind] + (j * s.variants + v) * s.anim + f,
    dx: 0,
    dy: TILE - PROP_H,
    flat: s.flat ?? false,
  }
}

/** Chair variants: the way the sitter looks. */
const CHAIR_FACING: readonly Dir[] = ['down', 'up', 'left', 'right']
/** Puddle variants. */
const PUDDLE = { sick: 0, water: 1, sickWithSign: 2 } as const
/** Towel animal variants. */
export const TOWEL = { swan: 0, elephant: 1, rabbit: 2, watching: 3 } as const

/** Small stable hash, so looks do not depend on draw order. */
const hash = (s: string) => {
  let h = 2_166_136_261
  for (const letter of s) {
    h = Math.imul(h ^ letter.codePointAt(0)!, 16_777_619)
  }
  return (h ^ (h >>> 15)) >>> 0
}

/** JOIN bits for the props of a kind that are next to this one. */
const near = (props: readonly Prop[], { x, y }: Prop, kind: PropKind) =>
  mask4((dx, dy) =>
    props.some(o => o.kind === kind && o.x === x + dx && o.y === y + dy),
  )

/** Chairs look at their table, or else at the stage. */
export const chairFacing = (props: readonly Prop[], chair: Prop): Dir => {
  const table = near(props, chair, 'table')
  if (table & S) return 'down'
  if (table & N) return 'up'
  if (table & W) return 'left'
  if (table & E) return 'right'
  const stage = props.find(o => o.kind === 'stage' && o.roomId === chair.roomId)
  return stage && stage.y < chair.y ? 'up' : 'down'
}

/** Picks joins and a variant for a prop from the props around it. */
export const shipPropFrame = (
  props: readonly Prop[],
  prop: Prop,
  anim = 0,
): PropFrame => {
  let variant = hash(prop.id)
  if (prop.kind === 'chair') {
    variant = CHAIR_FACING.indexOf(chairFacing(props, prop))
  }
  if (prop.kind === 'puddle') variant = PUDDLE.sick
  if (prop.item) variant = itemFrame(prop.item)
  return propFrame(prop.kind, {
    join: near(props, prop, prop.kind),
    variant,
    anim,
  })
}
