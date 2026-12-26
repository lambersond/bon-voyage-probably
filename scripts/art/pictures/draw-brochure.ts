import { Img } from '../img'
import { savePng } from '../png'
import { write } from './lettering'
import { smallShip } from './small-ship'
import { PICTURES } from '@/game/atlas'

/** The framed brochure on the wall. The small print has been scraped off. */
export const drawBrochure = () => {
  const { width, height, url } = PICTURES.brochure
  const img = new Img(width, height, 'K')
  img.rect(1, 1, width - 2, height - 2, 'o')
  img.rect(1, 1, width - 2, 1, 'Y')
  img.rect(1, height - 2, width - 2, 1, 'w')
  img.rect(4, 4, width - 8, height - 8, 'K')
  img.rect(5, 5, width - 10, height - 10, 'c')

  write(img, 'THE', 38, 7)
  write(img, 'UNSINKABLE', 24, 13)
  write(img, 'SHIP.*', 34, 19)

  img.rect(5, 26, width - 10, 35, 'b')
  img.blit(smallShip(), 12, 27)
  img.rect(5, 57, width - 10, 5, 'B')
  for (let x = 6; x < width - 6; x += 6) img.rect(x, 56, 4, 1, 'i')

  write(img, '*', 8, 64)
  img.rect(14, 64, 58, 3, 'p')
  for (let x = 14; x < 72; x += 5) img.rect(x, 65, 3, 1, 'c')
  savePng(img, url)
}
