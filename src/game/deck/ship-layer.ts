import {
  isAnimatedTile,
  SHEETS,
  shipTiles,
  TILE,
  tileFrame,
  type TileAt,
} from '../atlas'
import { LAYER, VIEW_H, VIEW_W } from './constants'
import { softer, WHITE } from './light'
import { isOpenAir, lockedRoomAt, type Ship, type TileKind } from '@/core'
import type { Point } from './types'
import type Phaser from 'phaser'

/** Sea drawn past the edge of the map, in tiles. */
const MARGIN = 9

/** Tiles that are always outside, walkable or not. */
const WEATHER = new Set<TileKind>(['sea', 'hull', 'railing', 'deck', 'pool'])

const isDoor = (kind: TileKind | undefined) =>
  kind === 'door' || kind === 'crewDoor'

/** The floors, walls and doors, with the sea around them. */
export class ShipLayer {
  #scene: Phaser.Scene
  #at: TileAt
  #layer: Phaser.Tilemaps.TilemapLayer
  #moving: Phaser.Tilemaps.Tile[] = []
  #tick = -1
  #open: Point | undefined
  #locks: Phaser.GameObjects.Image[] = []

  constructor(scene: Phaser.Scene, ship: Ship) {
    this.#scene = scene
    this.#at = shipTiles(ship)
    const map = scene.make.tilemap({
      tileWidth: TILE,
      tileHeight: TILE,
      width: ship.width + MARGIN * 2,
      height: ship.height + MARGIN * 2,
    })
    const tiles = map.addTilesetImage(SHEETS.tiles.key)!
    const edge = -MARGIN * TILE
    this.#layer = map.createBlankLayer(
      'ship',
      tiles,
      edge,
      edge,
    )! as Phaser.Tilemaps.TilemapLayer
    this.#layer.setDepth(LAYER.floor)
    for (let y = -MARGIN; y < ship.height + MARGIN; y++) {
      for (let x = -MARGIN; x < ship.width + MARGIN; x++) {
        const tile = this.#layer.putTileAt(
          tileFrame(this.#at, x, y),
          x + MARGIN,
          y + MARGIN,
        )
        if (tile && isAnimatedTile(this.#at(x, y))) this.#moving.push(tile)
      }
    }
  }

  /** Opens the door at this place and closes the last one. */
  openDoorAt({ x, y }: Point) {
    const isHere = isDoor(this.#at(x, y))
    if (isHere && this.#open?.x === x && this.#open.y === y) return
    if (this.#open) this.#drawDoor(this.#open, false)
    this.#open = isHere ? { x, y } : undefined
    if (this.#open) this.#drawDoor(this.#open, true)
  }

  #drawDoor({ x, y }: Point, open: boolean) {
    const tile = this.#layer.getTileAt(x + MARGIN, y + MARGIN)
    if (tile) tile.index = tileFrame(this.#at, x, y, 0, { open })
  }

  /** How many padlocks there are. */
  get locks() {
    return this.#locks.length
  }

  /** Hangs a padlock on each locked door, and takes down the old ones. */
  hangLocks(ship: Ship) {
    for (const lock of this.#locks) lock.destroy()
    this.#locks = ship.tiles.flatMap((_, i) => {
      const x = i % ship.width
      const y = Math.floor(i / ship.width)
      if (!lockedRoomAt(ship, x, y)) return []
      return this.#scene.add
        .image(x * TILE + 4, y * TILE + 3, 'lock')
        .setOrigin(0)
        .setDepth(LAYER.flat)
    })
  }

  paintWeather(ship: Ship, tint: number) {
    const isOutside = (x: number, y: number) =>
      WEATHER.has(this.#at(x, y) ?? 'sea') || isOpenAir(ship, x, y)
    const tintAt = (x: number, y: number) => {
      if (isOutside(x, y)) return tint
      // Only the outer face of a wall catches the weather.
      const kind = this.#at(x, y)
      const isFace = kind === 'wall' || isDoor(kind)
      return isFace && isOutside(x, y + 1) ? softer(tint) : WHITE
    }
    this.#layer.forEachTile(tile => {
      tile.tint = tintAt(tile.x - MARGIN, tile.y - MARGIN)
    })
  }

  /** Moves the water near the middle of the view. */
  animate(tick: number, { centerX, centerY }: Phaser.Geom.Rectangle) {
    if (tick === this.#tick) return
    this.#tick = tick
    for (const tile of this.#moving) {
      const x = tile.x - MARGIN
      const y = tile.y - MARGIN
      if (
        Math.abs(x * TILE - centerX) < VIEW_W &&
        Math.abs(y * TILE - centerY) < VIEW_H
      ) {
        tile.index = tileFrame(this.#at, x, y, tick)
      }
    }
  }
}
