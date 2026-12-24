import { Img } from '../img'
import { rng } from '../utils'
import type { Color } from '@/game/atlas'

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const dither = (x: number, y: number, v: number) =>
  v * 16 > (BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5

/** Vertical color ramp with a dithered band between each pair of colors. */
export const ramp = (img: Img, y0: number, y1: number, colors: Color[]) => {
  for (let y = y0; y < y1; y++) {
    const t = ((y - y0) / (y1 - y0)) * (colors.length - 1)
    const i = Math.min(Math.floor(t), colors.length - 2)
    const v = Math.min(1, Math.max(0, (t - i - 0.3) / 0.4))
    for (let x = 0; x < img.w; x++)
      img.set(x, y, colors[dither(x, y, v) ? i + 1 : i]!)
  }
}

/** A few round puffs with a flat, shaded bottom. */
export const cloud = (
  img: Img,
  x: number,
  y: number,
  puffs: [number, number, number][],
  c: Color,
  shade: Color,
) => {
  const base = y + 1
  const layer = new Img(img.w, img.h)
  for (const [dx, dy, r] of puffs) layer.ellipse(x + dx, y + dy, r * 1.3, r, c)
  for (let j = 0; j < img.h; j++)
    for (let i = 0; i < img.w; i++) {
      if (!layer.get(i, j) || j > base) continue
      const low = !layer.get(i, j + 3) || j > base - 2
      img.set(i, j, low ? shade : c)
    }
}

/** Swell lines that get longer and further apart toward the viewer. */
export const openSea = (
  img: Img,
  y0: number,
  colors: [Color, Color],
  light: Color,
  dark: Color,
  seed: number,
) => {
  ramp(img, y0, img.h, colors)
  const r = rng(seed)
  for (let y = y0 + 2; y < img.h; y += 2 + Math.floor((y - y0) / 14)) {
    const near = (y - y0) / (img.h - y0)
    for (let x = -10; x < img.w;) {
      const len = Math.round(3 + near * 12 + r() * 6)
      const c = r() < 0.55 ? light : dark
      for (let i = 0; i < len; i++) {
        const up = near > 0.35 && (i < 2 || i > len - 3) ? 1 : 0
        img.set(x + i, y - up, c)
      }
      x += len + Math.round(5 + near * 14 + r() * 16)
    }
  }
}
