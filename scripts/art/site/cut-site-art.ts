import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'
import {
  frameRect,
  PALETTE,
  propFrame,
  SHEETS,
  tileFrame,
  type Sheet,
} from '@/game/atlas'

const TILE = 16
const ICON_SCALE = 4
/** Empty rows above the life ring in its frame. */
const ICON_TOP = 11

const load = ({ url }: Sheet) =>
  PNG.sync.read(readFileSync(path.join('public', url)))

const save = (png: PNG, file: string) => {
  writeFileSync(file, PNG.sync.write(png))
  process.stdout.write(`${file}  ${png.width}x${png.height}\n`)
}

/** Open sea that repeats without a seam, for behind the pages. */
function cutSea() {
  const tiles = load(SHEETS.tiles)
  const sea = new PNG({ width: 4 * TILE, height: 2 * TILE })
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 4; x++) {
      const frame = tileFrame(() => 'sea', x, y, 0)
      const { x: left, y: top } = frameRect(SHEETS.tiles, frame)
      PNG.bitblt(tiles, sea, left, top, TILE, TILE, x * TILE, y * TILE)
    }
  }
  save(sea, 'public/ui/sea.png')
}

/** The browser tab shows a life ring on the sea. */
function cutIcon() {
  const props = load(SHEETS.props)
  const from = frameRect(SHEETS.props, propFrame('lifeRing').frame)
  const size = TILE * ICON_SCALE
  const water = Buffer.from(`${PALETTE.B.slice(1)}ff`, 'hex')
  const icon = new PNG({ width: size, height: size })
  for (let i = 0; i < size * size; i++) {
    const x = from.x + Math.floor((i % size) / ICON_SCALE)
    const y = from.y + ICON_TOP + Math.floor(i / size / ICON_SCALE)
    const at = (y * props.width + x) * 4
    const isDrawn = props.data[at + 3]! > 0
    icon.data.set(isDrawn ? props.data.subarray(at, at + 4) : water, i * 4)
  }
  save(icon, 'src/app/icon.png')
}

/** Pictures for the site itself, cut from the sheets of the game. */
export const cutSiteArt = () => {
  cutSea()
  cutIcon()
}
