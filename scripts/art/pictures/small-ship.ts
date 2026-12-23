import { Img } from '../img'

/** The same ship, far away. */
export const smallShip = () => {
  const s = new Img(64, 34)
  s.poly(
    [
      [3, 21],
      [48, 21],
      [61, 19],
      [55, 32],
      [6, 32],
    ],
    'W',
  )
  s.rect(4, 27, 54, 3, 'N')
  s.rect(6, 30, 51, 2, 'R')
  s.rect(6, 16, 44, 5, 'W')
  s.rect(9, 11, 39, 5, 'W')
  s.rect(38, 7, 11, 4, 'W')
  s.rect(40, 8, 9, 2, 'N')
  for (let x = 8; x < 48; x += 7) s.rect(x, 18, 5, 2, 'O')
  for (let x = 11; x < 46; x += 3) s.rect(x, 13, 2, 1, 'D')
  for (let x = 8; x < 54; x += 4) s.set(x, 24, 'D')
  s.poly(
    [
      [18, 3],
      [25, 3],
      [27, 11],
      [19, 11],
    ],
    'M',
  )
  s.rect(18, 2, 7, 2, 'N')
  s.rect(21, 6, 3, 3, 'Y')
  s.rect(43, 2, 1, 5, 's')
  s.outline()
  return s
}
