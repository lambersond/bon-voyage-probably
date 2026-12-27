export const VIEW_W = 240
export const VIEW_H = 160

/**
 * Drawing order. Things in `sorted` are sorted by where their feet are, so
 * they go up by two for every row of pixels of the whole ship.
 */
export const LAYER = {
  floor: 0,
  flat: 1,
  fog: 2,
  sorted: 10,
  dark: 90_000,
  mark: 95_000,
  curtain: 97_000,
  scene: 99_000,
}

/** Rows that show of someone up to the neck in water, and how low they sink. */
export const NECK_DEEP = 13
export const SINK = 4

/** The sheet of darkness is larger than the view, so shaking shows no edge. */
export const DARK_W = VIEW_W + 80
export const DARK_H = VIEW_H + 160
