import type { Paint } from './types'
import type { Color } from '@/game/atlas'

/** A uniform cap with a peak and a band. */
export const peakedCap =
  (cloth: Color, shade: Color, tall: number): Paint =>
  (img, view, y) => {
    img.rect(3, y - tall, 10, tall - 1, cloth)
    img.rect(4, y - tall - 1, 8, 1, cloth)
    img.rect(3, y - 2, 10, 1, shade)
    img.rect(4, y - 1, 8, 1, 'K')
    img.rect(4, y, 8, 1, 'N')
    if (view === 'front') img.rect(4, y + 1, 8, 1, 'K')
    if (view === 'side') img.rect(2, y + 1, 5, 1, 'K')
  }
