export const VIEW_W = 240
export const VIEW_H = 160

/** Drawing order. Things in `sorted` are sorted by where their feet are. */
export const LAYER = {
  floor: 0,
  flat: 1,
  fog: 2,
  sorted: 10,
  dark: 9000,
  mark: 9500,
  scene: 9900,
}

/** The sheet of darkness is larger than the view, so shaking shows no edge. */
export const DARK_W = VIEW_W + 80
export const DARK_H = VIEW_H + 160
