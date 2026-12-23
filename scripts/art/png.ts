import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'
import { Img } from './img'
import { frameRect, PALETTE, type Sheet } from '@/game/atlas'

const OUT_DIR = path.resolve('public/art')

/** Writes a picture to public/art, under the name the game asks for. */
export const savePng = (img: Img, url: string) => {
  const png = new PNG({ width: img.w, height: img.h })
  for (const [i, c] of img.d.entries()) {
    if (!c) continue
    const v = Number.parseInt(PALETTE[c].slice(1), 16)
    png.data[i * 4] = v >> 16
    png.data[i * 4 + 1] = (v >> 8) & 255
    png.data[i * 4 + 2] = v & 255
    png.data[i * 4 + 3] = 255
  }
  mkdirSync(OUT_DIR, { recursive: true })
  const file = path.join(OUT_DIR, path.basename(url))
  writeFileSync(
    file,
    PNG.sync.write(png, { filterType: 0, deflateStrategy: 0 }),
  )
  process.stdout.write(`${path.basename(file)}  ${img.w}x${img.h}\n`)
}

/** An empty sheet with room for all its frames. */
export const newSheet = (s: Sheet) =>
  new Img(
    s.columns * s.frameWidth,
    Math.ceil(s.count / s.columns) * s.frameHeight,
  )

/** Puts a picture in its place on the sheet. */
export const put = (sheet: Img, spec: Sheet, frame: number, img: Img) => {
  const r = frameRect(spec, frame)
  sheet.blit(img, r.x, r.y)
}
