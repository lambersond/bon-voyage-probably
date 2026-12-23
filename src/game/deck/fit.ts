import { VIEW_H, VIEW_W } from './constants'
import type { Fit } from './types'

/** From here on nobody can see that some pixels are a bit wider than others. */
const FINE_DPR = 2.5
/** Here one can, barely. Better than a picture that is much too small. */
const SHARP_DPR = 2
const SMALL_K = 4

/** The largest crisp size for the view inside a box on the page. */
export const fitView = (
  box: { left: number; top: number; width: number; height: number },
  dpr: number,
): Fit => {
  // A hair of slack, since boxes are often a rounding error short.
  const room = Math.min((box.width * dpr) / VIEW_W, (box.height * dpr) / VIEW_H)
  // Whole steps keep the pixels even, but would leave a third of a phone empty.
  const mayBeUneven = dpr >= FINE_DPR || (dpr >= SHARP_DPR && room < SMALL_K)
  const k = Math.max(1, mayBeUneven ? room : Math.floor(room + 0.01))
  const scale = k / dpr
  const width = VIEW_W * scale
  const height = VIEW_H * scale
  const snap = (edge: number, room: number) =>
    Math.round((edge + room / 2) * dpr) / dpr - edge
  return {
    k,
    scale,
    width,
    height,
    left: snap(box.left, box.width - width),
    top: snap(box.top, box.height - height),
  }
}
