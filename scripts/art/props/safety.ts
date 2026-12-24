import { CLEAR } from '../img'
import { JOIN } from '@/game/atlas'
import type { PropArt } from './types'

const { E, W } = JOIN

export const lifeRing: PropArt = img => {
  img.rect(7, 25, 2, 6, 's')
  img.rect(6, 25, 1, 6, 'K')
  img.rect(9, 25, 1, 6, 'K')
  img.rect(5, 30, 6, 1, 'K')
  img.ellipse(7.5, 18.5, 7.6, 7.6, 'K')
  img.ellipse(7.5, 18.5, 6.6, 6.6, 'O')
  for (let y = 11; y < 27; y++)
    for (let x = 0; x < 16; x++)
      if (img.get(x, y) === 'O') {
        const dx = Math.abs(x - 7.5)
        const dy = Math.abs(y - 18.5)
        if (dx < 2.2 || dy < 2.2) img.set(x, y, 'W')
      }
  img.ellipse(7.5, 18.5, 3.6, 3.6, 'K')
  img.ellipse(7.5, 18.5, 2.6, 2.6, CLEAR)
}

/** Where the windows and the supports go, in each part of a long lifeboat. */
const LIFEBOAT = {
  left: { windows: [6, 11], props: [6] },
  right: { windows: [2, 7], props: [9] },
  middle: { windows: [2, 10], props: [] },
}

const boatPart = (isLeft: boolean, isRight: boolean) => {
  if (isLeft) return 'left'
  return isRight ? 'right' : 'middle'
}

export const lifeboat: PropArt = (img, join) => {
  if (join === 0) {
    img.art(
      `
      .....KKKKKK.....
      ....KWWWWWWK....
      ...KWWWWWWWsK...
      ..KWKKKKKKKKsK..
      ..KWKbbNbbNNsK..
      ..KWKKKKKKKKsK..
      .KKKKKKKKKKKKKK.
      KYYYYYYYYYYYYYYK
      KOOOOOOOOOOOOORK
      KOWOOWOOOWOOWORK
      .KOWWOWWWOWWORK.
      .KOOOOOOOOOOORK.
      ..KRRRRRRRRRRK..
      ...KRRRRRRRRK...
      ..KKKKKKKKKKKK..
      ..KGK......KGK..
      ..KgK......KgK..
      ..KgKKKKKKKKgK..
      .KgggggggggggGK.
      .KKKKKKKKKKKKKK.`,
      0,
      12,
    )
    return
  }
  const l = !(join & W)
  const r = !(join & E)
  const part = LIFEBOAT[boatPart(l, r)]
  img.rect(0, 11, 16, 7, 'W')
  img.rect(0, 18, 16, 8, 'O')
  img.rect(0, 24, 16, 2, 'R')
  const carve = (sx: number, dir: number) => {
    const cut = [7, 5, 4, 3, 3, 2, 2, 0, 0, 0, 1, 1, 2, 3, 5]
    for (const [i, n] of cut.entries()) {
      for (let k = 0; k <= n; k++) img.set(sx + dir * k, 11 + i, CLEAR)
    }
  }
  if (l) carve(0, 1)
  if (r) carve(15, -1)
  img.outline()
  img.rect(l ? 1 : 0, 18, 16 - (l ? 1 : 0) - (r ? 1 : 0), 1, 'Y')
  for (let x = l ? 2 : 0; x < (r ? 14 : 16); x++)
    img.set(x, 21 + (x % 4 === 1 || x % 4 === 2 ? 1 : 0), 'W')
  for (const x of part.windows) {
    img.rect(x, 13, 4, 4, 'K')
    img.rect(x + 1, 14, 2, 2, 'N')
    img.set(x + 1, 14, 'b')
  }
  const x0 = l ? 2 : 0
  const w = 16 - x0 - (r ? 2 : 0)
  img.rect(x0, 29, w, 3, 'K')
  img.rect(x0 + (l ? 1 : 0), 30, w - (l ? 1 : 0) - (r ? 1 : 0), 1, 'g')
  for (const x of part.props) {
    img.rect(x - 1, 27, 3, 3, 'K')
    img.rect(x, 27, 1, 4, 'g')
  }
}

export const medCabinet: PropArt = img => {
  img.art(
    `
    .KKKKKKKKKKKKKK.
    .KWWWWWWWWWWWWK.
    .KWWWWWeeWWWWWK.
    .KWWWWWeeWWWWWK.
    .KWWWeeeeeeWWWK.
    .KWWWeeeeeeWWWK.
    .KWWWWWeeWWWWWK.
    .KWWWWWeeWWWWWK.
    .KssssssssssssK.
    .KKKKKKKKKKKKKK.
    .KiiiiiKKiiiiiK.
    .KiReYiKKiBWiiK.
    .KiReYiKKiBWMiK.
    .KsssssKKsssssK.
    .KiMWiiKKiYRiiK.
    .KiMWeiKKiYReiK.
    .KsssssKKsssssK.
    .KKKKKKKKKKKKKK.
    .KWWWWWggWWWWWK.
    .KWWWWWWWWWWWWK.
    .KsssssggsssssK.
    .KKKKKKKKKKKKKK.`,
    0,
    9,
  )
}

export const medBed: PropArt = img => {
  img.art(
    `
    .KKKKKKKKKKKKKK.
    .KgKKKKKKKKKKgK.
    .KgKWWWWWWWWKgK.
    .KgKWsWWWWsWKgK.
    .KgKWWWWWWWWKgK.
    .KgKssssssssKgK.
    .KgKaaaaaaaaKgK.
    .KgKatttttttKgK.
    .KgKtttWWtttKgK.
    .KgKtttWWtttKgK.
    .KgKtWWWWWWtKgK.
    .KgKtWWWWWWtKgK.
    .KgKtttWWtttKgK.
    .KgKtttWWtttKgK.
    .KgKttttttttKgK.
    .KgKTTTTTTTTKgK.
    .KgKKKKKKKKKKgK.
    .KggggggggggggK.
    .KGKKKKKKKKKKGK.
    .KGK........KGK.
    .KKK........KKK.`,
    0,
    10,
  )
}
