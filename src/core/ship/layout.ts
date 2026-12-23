import { planBlock } from './plan-block'
import type { Builder } from './builder'
import type { Layout, PoolPlace, Rect } from './types'

/** Open deck above and below the superstructure, hull included. */
const MARGIN = 4
/** Room kept free at one end for the bridge. */
const BRIDGE_ZONE = 10

/**
 * Plans the superstructure with the bridge on the right. `flip` mirrors that
 * when the bridge belongs on the left. The pool is not flipped yet.
 */
export function layOut(
  b: Builder,
  poolAt: PoolPlace,
  flip: (rect: Rect) => Rect,
): Layout {
  const from = 1 + (poolAt === 'middle' ? 4 : 11)
  const to = b.width - 2 - BRIDGE_ZONE
  const span = { from, length: to - from + 1 }
  const layout =
    poolAt === 'middle' ? aroundPool(b, span, flip) : besidePool(b, span, flip)
  return { ...layout, bridgeX: to }
}

const zone = (b: Builder) => ({ y: MARGIN, h: b.height - 2 * MARGIN })

/** Two blocks with the pool between them. */
function aroundPool(
  b: Builder,
  { from, length }: { from: number; length: number },
  flip: (rect: Rect) => Rect,
) {
  const { r } = b
  const gap = r.int(7, 8)
  const first = Math.floor((length - gap) / 2) + r.int(-1, 1)
  const strips = [
    ...planBlock(b, flip({ ...zone(b), x: from, w: first })),
    ...planBlock(
      b,
      flip({ ...zone(b), x: from + first + gap, w: length - gap - first }),
    ),
  ]
  const h = r.int(9, Math.min(13, zone(b).h))
  const y = Math.floor(b.height / 2) - Math.floor(h / 2) + r.int(-1, 1)
  return { strips, pool: { x: from + first, y, w: gap, h } }
}

/** One block, with the pool at the far end from the bridge. */
function besidePool(
  b: Builder,
  { from, length }: { from: number; length: number },
  flip: (rect: Rect) => Rect,
) {
  const strips = planBlock(b, flip({ ...zone(b), x: from, w: length }))
  const h = b.r.int(8, 12)
  const y = Math.floor(b.height / 2) - Math.floor(h / 2)
  return { strips, pool: { x: from - 8, y, w: 8, h } }
}
