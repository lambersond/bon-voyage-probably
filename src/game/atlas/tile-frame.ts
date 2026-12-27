import { mask4, mask8, mod } from './joins'
import { TILE_ANIM_FRAMES, tileIndex } from './tile-index'
import type { CapSide, FaceStyle, TileAt, TileOptions } from './types'
import type { Ship, TileKind } from '@/core/types'

/** Suggested time per animation frame. */
export const TILE_ANIM_MS = 260

const isDoor = (k: TileKind | undefined) => k === 'door' || k === 'crewDoor'
const isStairs = (k: TileKind | undefined) =>
  k === 'stairsUp' || k === 'stairsDown' || k === 'stairsRoped' || k === 'lift'

/** A door in a wall that runs up and down the screen. */
const isSidewaysDoor = (at: TileAt, x: number, y: number) =>
  at(x - 1, y) !== 'wall' &&
  at(x + 1, y) !== 'wall' &&
  (at(x, y - 1) === 'wall' || at(x, y + 1) === 'wall')

/** Walls, and what sits in the same line as a wall seen from the front. */
const isWallish = (at: TileAt, x: number, y: number) => {
  const k = at(x, y)
  const isFrontDoor = isDoor(k) && !isSidewaysDoor(at, x, y)
  return k === 'wall' || isStairs(k) || isFrontDoor
}

const faceStyle = (below: TileKind | undefined): FaceStyle => {
  switch (below) {
    case 'carpet': {
      return 'papered'
    }
    case 'floor':
    case 'door': {
      return 'plain'
    }
    case 'tileFloor': {
      return 'tiled'
    }
    case 'crewFloor':
    case 'crewDoor': {
      return 'crew'
    }
    default: {
      return 'outside'
    }
  }
}

const capSide = (at: TileAt, x: number, y: number): CapSide => {
  if (!isWallish(at, x, y)) return 'open'
  return at(x, y) === 'wall' && isWallish(at, x, y + 1) ? 'cap' : 'face'
}

/**
 * Frame in SHEETS.tiles for the tile at (x, y). Every frame is opaque.
 * `anim` is a running animation counter; it only matters for sea and pool.
 */
export const tileFrame = (
  at: TileAt,
  x: number,
  y: number,
  anim = 0,
  { open = false }: TileOptions = {},
): number => {
  const kind = at(x, y) ?? 'sea'
  const f = mod(Math.floor(anim), TILE_ANIM_FRAMES)
  const pos = mod(y, 2) * 4 + mod(x, 4)
  const shade = isWallish(at, x, y - 1)
  switch (kind) {
    case 'sea': {
      const isShip = (dx: number, dy: number) =>
        (at(x + dx, y + dy) ?? 'sea') !== 'sea'
      const ends =
        (isShip(-1, -1) || isShip(-1, 0) ? 0 : 2) |
        (isShip(1, -1) || isShip(1, 0) ? 0 : 1)
      return tileIndex.sea(mask4(isShip), ends, pos, f)
    }
    case 'hull': {
      const sea = mask4((dx, dy) => (at(x + dx, y + dy) ?? 'sea') === 'sea')
      return tileIndex.hull(sea, mod(x, 2))
    }
    case 'railing': {
      return tileIndex.railing(
        mask4((dx, dy) => at(x + dx, y + dy) === 'railing'),
        pos,
      )
    }
    case 'deck': {
      return tileIndex.deck(pos, shade)
    }
    case 'floor': {
      return tileIndex.floor(mod(x + y, 2), shade)
    }
    case 'carpet': {
      return tileIndex.carpet(
        mask4((dx, dy) => {
          const k = at(x + dx, y + dy)
          return k === 'carpet' || isDoor(k) || (dy < 0 && isStairs(k))
        }),
        shade,
      )
    }
    case 'tileFloor': {
      return tileIndex.tileFloor(shade)
    }
    case 'crewFloor': {
      return tileIndex.crewFloor(shade)
    }
    case 'door':
    case 'crewDoor': {
      return tileIndex.door(kind === 'crewDoor', isSidewaysDoor(at, x, y), open)
    }
    case 'stairsUp':
    case 'stairsDown': {
      return tileIndex.stairs(kind === 'stairsUp', at(x, y + 1) === 'crewFloor')
    }
    case 'stairsRoped': {
      return tileIndex.ropedStairs()
    }
    case 'lift': {
      return tileIndex.lift()
    }
    case 'pool': {
      const water = mask8((dx, dy) => at(x + dx, y + dy) === 'pool')
      return tileIndex.pool(water, mod(y, 2) * 2 + mod(x, 2), f)
    }
    case 'wall': {
      const up = isWallish(at, x, y - 1)
      if (isWallish(at, x, y + 1)) {
        return tileIndex.wallCap(
          capSide(at, x - 1, y),
          capSide(at, x + 1, y),
          up,
        )
      }
      const style = faceStyle(at(x, y + 1))
      const detail = mod(x, style === 'outside' ? 2 : 4) === 1
      return tileIndex.wallFace(
        style,
        detail ? 1 : 0,
        isWallish(at, x - 1, y),
        isWallish(at, x + 1, y),
        up,
      )
    }
  }
}

export const isAnimatedTile = (kind: TileKind | undefined) =>
  kind === undefined || kind === 'sea' || kind === 'pool'

/** A TileAt for a generated ship. */
export const shipTiles =
  (ship: Pick<Ship, 'width' | 'height' | 'tiles'>): TileAt =>
  (x, y) =>
    x < 0 || y < 0 || x >= ship.width || y >= ship.height
      ? undefined
      : ship.tiles[y * ship.width + x]
