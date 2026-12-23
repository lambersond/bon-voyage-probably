import { PALETTE, type Color } from '@/game/atlas'
import type { Px } from './types'

const isColor = (c: string): c is Color => c in PALETTE

/** Paint with this to rub a pixel out. */
export const CLEAR: Px = undefined

/** A small picture of palette letters. */
export class Img {
  readonly d: Px[]
  constructor(
    readonly w: number,
    readonly h: number,
    fill?: Color,
  ) {
    this.d = Array.from({ length: w * h }, () => fill)
  }

  get(x: number, y: number): Px {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    return this.d[y * this.w + x]
  }

  set(x: number, y: number, c: Px) {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    this.d[y * this.w + x] = c
  }

  rect(x: number, y: number, w: number, h: number, c: Px) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) this.set(x + i, y + j, c)
  }

  /** Outline of a rectangle, one pixel thick. */
  box(x: number, y: number, w: number, h: number, c: Px) {
    this.rect(x, y, w, 1, c)
    this.rect(x, y + h - 1, w, 1, c)
    this.rect(x, y, 1, h, c)
    this.rect(x + w - 1, y, 1, h, c)
  }

  line(x0: number, y0: number, x1: number, y1: number, c: Px) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let i = 0; i <= n; i++)
      this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c)
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, c: Px) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, c)
  }

  poly(pts: readonly (readonly [number, number])[], c: Px) {
    const ys = pts.map(p => p[1])
    for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs: number[] = []
      for (const [i, a] of pts.entries()) {
        const b = pts[(i + 1) % pts.length]
        if (!b || a[1] === b[1]) continue
        const lo = Math.min(a[1], b[1])
        const hi = Math.max(a[1], b[1])
        if (y < lo || y >= hi) continue
        xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]))
      }
      const edges = xs.toSorted((a, b) => a - b)
      for (let i = 0; i + 1 < edges.length; i += 2)
        this.span(edges[i]!, edges[i + 1]!, y, c)
    }
  }

  private span(from: number, to: number, y: number, c: Px) {
    for (let x = Math.round(from); x <= Math.round(to); x++) this.set(x, y, c)
  }

  /** Rows of palette letters. A dot leaves the pixel alone. */
  art(rows: string, x = 0, y = 0) {
    for (const [j, row] of rows.trim().split('\n').entries()) {
      for (const [i, ch] of [...row.trim()].entries()) {
        if (isColor(ch)) this.set(x + i, y + j, ch)
      }
    }
    return this
  }

  blit(src: Img, x: number, y: number, flip = false) {
    for (let j = 0; j < src.h; j++)
      for (let i = 0; i < src.w; i++) {
        const c = src.get(flip ? src.w - 1 - i : i, j)
        if (c) this.set(x + i, y + j, c)
      }
    return this
  }

  crop(x: number, y: number, w: number, h: number) {
    const out = new Img(w, h)
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) out.set(i, j, this.get(x + i, y + j))
    return out
  }

  /** Rings every painted area with ink. */
  outline(c: Color = 'K') {
    const src = this.crop(0, 0, this.w, this.h)
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (src.get(x, y)) continue
        if (
          src.get(x - 1, y) ||
          src.get(x + 1, y) ||
          src.get(x, y - 1) ||
          src.get(x, y + 1)
        )
          this.set(x, y, c)
      }
    return this
  }

  recolor(map: Partial<Record<Color, Color>>) {
    for (const [i, c] of this.d.entries()) {
      if (c) this.d[i] = map[c] ?? c
    }
    return this
  }
}
