import { Img } from '../img'
import { savePng } from '../png'
import { smallShip } from './small-ship'
import { PICTURES } from '@/game/atlas'

/** Five rows per letter, for the few letters the brochure needs. */
const LETTERS: Record<string, string> = {
  A: '.K. K.K KKK K.K K.K',
  B: 'KK. K.K KK. K.K KK.',
  E: 'KKK K.. KK. K.. KKK',
  H: 'K.K K.K KKK K.K K.K',
  I: 'KKK .K. .K. .K. KKK',
  K: 'K.K K.K KK. K.K K.K',
  L: 'K.. K.. K.. K.. KKK',
  N: 'KK. K.K K.K K.K K.K',
  P: 'KKK K.K KKK K.. K..',
  S: 'KKK K.. KKK ..K KKK',
  T: 'KKK .K. .K. .K. .K.',
  U: 'K.K K.K K.K K.K KKK',
  '.': '... ... ... ... .K.',
  '*': 'K.K .K. K.K ... ...',
}

const write = (img: Img, text: string, x: number, y: number) => {
  for (const [i, letter] of [...text].entries()) {
    const rows = LETTERS[letter]
    if (rows) img.art(rows.replaceAll(' ', '\n'), x + i * 4, y)
  }
}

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
