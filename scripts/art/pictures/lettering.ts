import type { Img } from '../img'

/** Five rows per letter, for the few letters that the pictures need. */
const LETTERS: Record<string, string> = {
  A: '.K. K.K KKK K.K K.K',
  B: 'KK. K.K KK. K.K KK.',
  C: 'KKK K.. K.. K.. KKK',
  E: 'KKK K.. KK. K.. KKK',
  F: 'KKK K.. KK. K.. K..',
  G: 'KKK K.. K.K K.K KKK',
  H: 'K.K K.K KKK K.K K.K',
  I: 'KKK .K. .K. .K. KKK',
  K: 'K.K K.K KK. K.K K.K',
  L: 'K.. K.. K.. K.. KKK',
  N: 'KK. K.K K.K K.K K.K',
  O: 'KKK K.K K.K K.K KKK',
  P: 'KKK K.K KKK K.. K..',
  S: 'KKK K.. KKK ..K KKK',
  T: 'KKK .K. .K. .K. .K.',
  U: 'K.K K.K K.K K.K KKK',
  '.': '... ... ... ... .K.',
  '*': 'K.K .K. K.K ... ...',
}

/** Writes from the top left corner. Each dot is a square of `size` pixels. */
export const write = (
  img: Img,
  text: string,
  x: number,
  y: number,
  size = 1,
) => {
  for (const [i, letter] of [...text].entries())
    for (const [row, dots] of (LETTERS[letter] ?? '').split(' ').entries())
      for (const [column, dot] of [...dots].entries()) {
        if (dot !== 'K') continue
        const left = x + (i * 4 + column) * size
        img.rect(left, y + row * size, size, size, 'K')
      }
}
