import type { Img } from '../img'
import type { Look, View } from './types'

/** Shut, because it is that good. */
const shutEyes = (img: Img, view: View, y: number) => {
  if (view === 'front') {
    img.rect(5, y + 3, 2, 1, 'K')
    img.rect(9, y + 3, 2, 1, 'K')
  }
  if (view === 'side') img.rect(4, y + 3, 2, 1, 'K')
}

const smile = (img: Img, view: View, y: number) => {
  if (view === 'front') {
    img.rect(5, y + 5, 6, 1, 'K')
    img.rect(6, y + 6, 4, 1, 'K')
    img.rect(6, y + 5, 4, 1, 'W')
  }
  if (view === 'side') {
    img.rect(3, y + 5, 4, 1, 'K')
    img.rect(3, y + 5, 3, 1, 'W')
  }
}

export const turnGreen = (img: Img, { skin, shade }: Look) =>
  img.recolor({ [skin]: 'l', [shade]: 'e' })

/** The same person, some time after the shrimp: green, and very happy. */
export const zombie = (look: Look): Look => ({
  ...look,
  isReaching: true,
  noEyes: true,
  detail: (img, view, y, step) => {
    look.detail?.(img, view, y, step)
    if (!look.noEyes) shutEyes(img, view, y)
    smile(img, view, y)
    turnGreen(img, look)
  },
})
