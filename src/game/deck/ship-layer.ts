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
import {
  isOpenAir,
  lockedRoomAt,
  type Deck,
  type Ship,
  type TileKind,
} from '@/core'
import type { Point } from './types'
import type Phaser from 'phaser'

/** Sea drawn past the edge of a deck, in tiles. */
const MARGIN = 9

/** Tiles that are always outside, walkable or not. */
const WEATHER = new Set<TileKind>(['sea', 'hull', 'railing', 'deck', 'pool'])

const isDoor = (kind: TileKind | undefined) =>
  kind === 'door' || kind === 'crewDoor'

/** The floors, walls and doors of a deck, with the sea around them. */
export class ShipLayer {
  #scene: Phaser.Scene
  #at: TileAt
  #deck: Deck
  /** The first row that is drawn. */
  #top: number
  #layer: Phaser.Tilemaps.TilemapLayer
  #moving: Phaser.Tilemaps.Tile[] = []
  #tick = -1
  #open: Point[] = []
  #locks: Phaser.GameObjects.Image[] = []

  constructor(scene: Phaser.Scene, ship: Ship, deck: Deck) {
    this.#scene = scene
    this.#at = shipTiles(ship)
    this.#deck = deck
    this.#top = deck.y - MARGIN
    const width = ship.width + MARGIN * 2
    const height = deck.h + MARGIN * 2
    const map = scene.make.tilemap({
      tileWidth: TILE,
      tileHeight: TILE,
      width,
      height,
    })
    const tiles = map.addTilesetImage(SHEETS.tiles.key)!
    this.#layer = map.createBlankLayer(
      'ship',
      tiles,
      -MARGIN * TILE,
      this.#top * TILE,
    )! as Phaser.Tilemaps.TilemapLayer
    this.#layer.setDepth(LAYER.floor)
    for (let row = 0; row < height; row++) {
      for (let column = 0; column < width; column++) {
        const { x, y } = this.#placeOf({ x: column, y: row })
        const frame = tileFrame(this.#at, x, y)
        const tile = this.#layer.putTileAt(frame, column, row)
        if (tile && isAnimatedTile(this.#at(x, y))) this.#moving.push(tile)
      }
    }
  }

  destroy() {
    this.#layer.destroy()
    for (const lock of this.#locks) lock.destroy()
  }

  /** Where a tile of the picture is on the ship. */
  #placeOf({ x, y }: Point): Point {
    return { x: x - MARGIN, y: y + this.#top }
  }

  /** Opens every door that somebody stands in, and closes the others. */
  openDoorsFor(people: readonly Point[]) {
    for (const door of this.#open) this.#drawDoor(door, false)
    this.#open = people.filter(({ x, y }) => isDoor(this.#at(x, y)))
    for (const door of this.#open) this.#drawDoor(door, true)
  }

  #drawDoor({ x, y }: Point, open: boolean) {
    const tile = this.#layer.getTileAt(x + MARGIN, y - this.#top)
    if (tile) tile.index = tileFrame(this.#at, x, y, 0, { open })
  }

  /** How many padlocks there are. */
  get locks() {
    return this.#locks.length
  }

  /** Hangs a padlock on each locked door, and takes down the old ones. */
  hangLocks(ship: Ship) {
    for (const lock of this.#locks) lock.destroy()
    const { y: top, h } = this.#deck
    this.#locks = Array.from({ length: ship.width * h }, (_, i) => {
      const x = i % ship.width
      const y = top + Math.floor(i / ship.width)
      if (!lockedRoomAt(ship, x, y)) return []
      return this.#scene.add
        .image(x * TILE + 4, y * TILE + 3, 'lock')
        .setOrigin(0)
        .setDepth(LAYER.flat)
    }).flat()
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
      const { x, y } = this.#placeOf(tile)
      tile.tint = tintAt(x, y)
    })
  }

  /** Moves the water near the middle of the view. */
  animate(tick: number, { centerX, centerY }: Phaser.Geom.Rectangle) {
    if (tick === this.#tick) return
    this.#tick = tick
    for (const tile of this.#moving) {
      const { x, y } = this.#placeOf(tile)
      if (
        Math.abs(x * TILE - centerX) < VIEW_W &&
        Math.abs(y * TILE - centerY) < VIEW_H
      ) {
        tile.index = tileFrame(this.#at, x, y, tick)
      }
    }
  }
}
