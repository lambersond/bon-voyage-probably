const rgb = (hex: string) => Number.parseInt(hex, 16)

/** No tint: the art as it was drawn. */
export const WHITE = rgb('ffffff')

/** Daylight on the open deck, as a tint that multiplies the art. */
const STOPS: readonly (readonly [number, number])[] = [
  [480, rgb('ffeedd')],
  [560, WHITE],
  [1080, WHITE],
  [1140, rgb('ffc48c')],
  [1185, rgb('f08f8a')],
  [1230, rgb('8a7ab8')],
  [1290, rgb('5a68a8')],
  [1440, rgb('4d5a9c')],
]

const mix = (a: number, b: number, t: number) => {
  let out = 0
  for (const shift of [16, 8, 0]) {
    const from = (a >> shift) & 255
    const to = (b >> shift) & 255
    out |= Math.round(from + (to - from) * t) << shift
  }
  return out
}

/** Changes in steps of five minutes, so the map is not repainted each step. */
export const daylight = (clock: number): number => {
  const minute = Math.floor(clock / 5) * 5
  for (let i = 1; i < STOPS.length; i++) {
    const [from, a] = STOPS[i - 1]!
    const [to, b] = STOPS[i]!
    if (minute <= to) {
      return mix(a, b, Math.max(0, (minute - from) / (to - from)))
    }
  }
  return STOPS.at(-1)![1]
}

/** Halfway to white, for walls that catch only some of the weather. */
export const softer = (tint: number) => mix(tint, WHITE, 0.5)
