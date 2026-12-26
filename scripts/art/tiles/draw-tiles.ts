import { newSheet, put, savePng } from '../png'
import { doorTile } from './doors'
import { fieldTile, poolField, seaField, teakField } from './fields'
import { carpetTile, crewFloorTile, floorTile, tileFloorTile } from './floors'
import { hullTile, railingTile, seaTile } from './outside'
import { poolTile } from './pool'
import { liftTile, ropedStairsTile, stairsTile } from './stairs'
import { wallCapTile, wallFaceTile } from './walls'
import {
  BLOB_MASKS,
  FACE_STYLES,
  JOIN,
  SHEETS,
  TILE,
  TILE_ANIM_FRAMES,
  tileIndex,
  type CapSide,
  type Color,
} from '@/game/atlas'
import type { Img } from '../img'
import type { Place } from './types'

const BOOLS = [false, true]
const CAP_SIDES: readonly CapSide[] = ['open', 'face', 'cap']

/** Adds the shadow of a wall to the north. */
const shaded = (img: Img, isShaded: boolean, color: Color, deep: Color) => {
  if (isShaded) {
    img.rect(0, 0, TILE, 1, deep)
    img.rect(0, 1, TILE, 2, color)
  }
  return img
}

const drawWater = (at: Place, frame: number) => {
  const sea = seaField(frame)
  for (let ship = 0; ship < 16; ship++)
    for (let ends = 0; ends < (ship & JOIN.N ? 4 : 1); ends++)
      for (let pos = 0; pos < 8; pos++)
        at(
          tileIndex.sea(ship, ends, pos, frame),
          seaTile(fieldTile(sea, pos), ship, ends, frame),
        )
  const pool = poolField(frame)
  for (const mask of BLOB_MASKS)
    for (let pos = 0; pos < 4; pos++) {
      const water = pool.crop((pos % 2) * TILE, (pos >> 1) * TILE, TILE, TILE)
      at(tileIndex.pool(mask, pos, frame), poolTile(water, mask))
    }
}

const drawOpenDeck = (at: Place) => {
  const teak = teakField()
  for (let pos = 0; pos < 8; pos++) {
    for (const shade of BOOLS)
      at(
        tileIndex.deck(pos, shade),
        shaded(fieldTile(teak, pos), shade, 'o', 'w'),
      )
    for (let join = 0; join < 16; join++)
      at(tileIndex.railing(join, pos), railingTile(fieldTile(teak, pos), join))
  }
  for (let sea = 0; sea < 16; sea++) {
    at(tileIndex.hull(sea, 0), hullTile(sea, false))
    at(tileIndex.hull(sea, 1), hullTile(sea, true))
  }
}

const drawFloors = (at: Place) => {
  for (const shade of BOOLS) {
    for (let join = 0; join < 16; join++)
      at(
        tileIndex.carpet(join, shade),
        shaded(carpetTile(join), shade, 'n', 'K'),
      )
    at(tileIndex.floor(0, shade), shaded(floorTile(0), shade, 'o', 'w'))
    at(tileIndex.floor(1, shade), shaded(floorTile(1), shade, 'o', 'w'))
    at(tileIndex.tileFloor(shade), shaded(tileFloorTile(), shade, 's', 'g'))
    at(tileIndex.crewFloor(shade), shaded(crewFloorTile(), shade, 'G', 'K'))
  }
}

const drawWallsAndDoors = (at: Place) => {
  for (const crew of BOOLS)
    for (const sideways of BOOLS)
      for (const open of BOOLS)
        at(tileIndex.door(crew, sideways, open), doorTile(crew, sideways, open))
  for (const up of BOOLS)
    for (const crew of BOOLS)
      at(tileIndex.stairs(up, crew), stairsTile(up, crew))
  at(tileIndex.ropedStairs(), ropedStairsTile())
  at(tileIndex.lift(), liftTile())
  for (const up of BOOLS) {
    for (const left of CAP_SIDES)
      for (const right of CAP_SIDES)
        at(tileIndex.wallCap(left, right, up), wallCapTile(left, right, up))
    for (const style of FACE_STYLES)
      for (const v of [0, 1])
        for (const left of BOOLS)
          for (const right of BOOLS)
            at(
              tileIndex.wallFace(style, v, left, right, up),
              wallFaceTile(style, v === 1, left, right, up),
            )
  }
}

export const drawTiles = () => {
  const spec = SHEETS.tiles
  const sheet = newSheet(spec)
  const at: Place = (frame, img) => put(sheet, spec, frame, img)
  for (let frame = 0; frame < TILE_ANIM_FRAMES; frame++) drawWater(at, frame)
  drawOpenDeck(at)
  drawFloors(at)
  drawWallsAndDoors(at)
  savePng(sheet, spec.url)
}
