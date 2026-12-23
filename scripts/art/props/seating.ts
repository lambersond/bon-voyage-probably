import { Img } from '../img'
import { block } from './block'
import { JOIN } from '@/game/atlas'
import type { PropArt } from './types'

const { E, S, W } = JOIN

export const table: PropArt = (img, join) => {
  if (join === 0) {
    img.art(
      `
      .....KKKKKK.....
      ...KKWWWWWWKK...
      ..KWWWWWWWWWWK..
      .KWWWWWRRWWWWWK.
      .KWWWWRYYRWWWWK.
      .KWWWWWRRWWWWWK.
      .KWWsWWeeWWsWWK.
      .KsWWWWWWWWWWsK.
      .KRsWWWWWWWWsRK.
      .KRWRssssssRWRK.
      .KsRWRWRRWRWRsK.
      ..KKRWRWWRWRKK..
      ....KKKKKKKK....
      ......KnwK......
      .....KnwwwK.....
      .....KKKKKK.....`,
      0,
      15,
    )
    return
  }
  block(img, join, {
    top: 'W',
    lite: 'W',
    front: 'W',
    dark: 's',
    rise: 2,
    face: 6,
  })
  if (!(join & S))
    for (let x = join & W ? 0 : 1; x <= (join & E ? 15 : 14); x++)
      for (let y = 26; y < 31; y++)
        if (((x >> 1) + (y >> 1)) % 2) img.set(x, y, 'R')
  img.art('.ss.\nsWWs\nsWWs\n.ss.', 3, 17)
  img.art('.R.\nRYR\n.e.', 10, 17)
}

export const chair: PropArt = (img, _j, v) => {
  if (v === 0)
    img.art(
      `
      ..KKKKKKKKKK..
      .KooooooooooK.
      .KoKwoKKowKoK.
      .KoKwoKKowKoK.
      .KooooooooooK.
      .KKKKKKKKKKKK.
      .KtttttttttaK.
      .KttttttttttK.
      .KTTTTTTTTTTK.
      .KKKKKKKKKKKK.
      .KwK......KwK.
      .KwK......KwK.
      .KKK......KKK.`,
      1,
      17,
    )
  else if (v === 1)
    img.art(
      `
      ..KKKKKKKKKK..
      .KtttttttttaK.
      .KttttttttttK.
      .KttttttttttK.
      .KKKKKKKKKKKK.
      .KooooooooooK.
      .KoKwoKKowKoK.
      .KoKwoKKowKoK.
      .KooooooooooK.
      .KwwwwwwwwwwK.
      .KwKKKKKKKKwK.
      .KwK......KwK.
      .KKK......KKK.`,
      1,
      17,
    )
  else {
    const side = new Img(14, 14).art(
      `
      ........KKKK..
      ........KowK..
      ........KowK..
      ........KowK..
      .KKKKKKKKowK..
      .KatttttKowK..
      .KtttttttKwK..
      .KTTTTTTTKwK..
      .KKKKKKKKKwK..
      .KwK....KKwK..
      .KwK.....KwK..
      .KwK.....KwK..
      .KKK.....KKK..`,
    )
    img.blit(side, 1, 17, v === 3)
  }
}

export const deckChair: PropArt = (img, _j, v) => {
  img.art(
    `
    .KKKKKKKKKKKKKK.
    .KoKWWWWWWWWKoK.
    .KoKWWWWWWWWKoK.
    .KoKssssssssKoK.
    .KoKRRRRRRRRKoK.
    .KoKRRRRRRRRKoK.
    .KoKWWWWWWWWKoK.
    .KoKWWWWWWWWKoK.
    .KoKRRRRRRRRKoK.
    .KoKRRRRRRRRKoK.
    .KoKWWWWWWWWKoK.
    .KwKssssssssKwK.
    .KoKRRRRRRRRKoK.
    .KoKRRRRRRRRKoK.
    .KoKWWWWWWWWKoK.
    .KoKWWWWWWWWKoK.
    .KoKRRRRRRRRKoK.
    .KoKRRRRRRRRKoK.
    .KoKWWWWWWWWKoK.
    .KoKWWWWWWWWKoK.
    .KwKKKKKKKKKKwK.
    .KwK........KwK.
    .KKK........KKK.`,
    0,
    8,
  )
  if (v === 1) img.recolor({ R: 'B' })
  if (v === 2) img.recolor({ R: 'Y', s: 'p' })
}
