import type { PropArt } from './types'

/** What people keep in their cabins. All of it lies on the floor. */
const FLOOR = 16

/** One of the captains. The next one has more beard, and another coat. */
export const portrait: PropArt = (img, _j, v) => {
  img.art(
    `
    .KKKKKKKKKKKKKK.
    KYYYYYYYYYYYYYOK
    KYnnnnnnnnnnnnOK
    KYnbbbKKKKbbbnOK
    KYnbbKWWWWKbbnOK
    KYnbKWWYYWWKbnOK
    KYnbKNNNNNNKbnOK
    KYnbb111111bbnOK
    KYnbb1K11K1bbnOK
    KYnbb111111bbnOK
    KYnbbVVVVVVbbnOK
    KYnbbbVRRVbbbnOK
    KYnbNNNVVNNNbnOK
    KYnNNYNNNNYNNnOK
    KOOOOOOOOOOOOOOK
    .KKKKKKKKKKKKKK.`,
    0,
    FLOOR,
  )
  img.recolor(v === 0 ? { V: 's' } : { V: 'w', N: 'r', '1': '3', b: 'l' })
}

/** Three captain's hats, one in the other. */
export const hats: PropArt = (img, _j, v) => {
  img.art(
    `
    ....KKKKKKKK....
    ...KWWWWWWWsK...
    ..KWWWWYYWWWsK..
    ..KNNNNYYNNNNK..
    ...KKGGGGGGKK...
    ...KWKKKKKKsK...
    ..KWWWWYYWWWsK..
    ..KNNNNYYNNNNK..
    ...KKGGGGGGKK...
    ...KWKKKKKKsK...
    ..KWWWWYYWWWsK..
    ..KNNNNYYNNNNK..
    ...KKGGGGGGKK...
    .....KKKKKK.....`,
    0,
    FLOOR + 1,
  )
  if (v === 1) img.recolor({ N: 'r' })
}

/** Folded, with the band of the ship. */
export const towels: PropArt = (img, _j, v) => {
  img.art(
    `
    ..KKKKKKKKKKKK..
    .KWWWWWWWWWWWsK.
    .KBBBBBWWWBBBDK.
    .KWWWWWWWWWWWsK.
    .KKKKKKKKKKKKKK.
    KWWWWWWWWWWWWsK.
    KBBBWWWBBBBBBDK.
    KWWWWWWWWWWWWsK.
    .KKKKKKKKKKKKKK.
    ..KWWWWWWWWWWWsK
    ..KBBBBBBWWWBBDK
    ..KWWWWWWWWWWWsK
    ...KKKKKKKKKKKK.`,
    0,
    FLOOR + 2,
  )
  if (v === 1) img.recolor({ B: 'R', D: 'r' })
}

/** All of them say the same. */
export const notes: PropArt = (img, _j, v) => {
  if (v === 0)
    img.art(
      `
      ...KKKKKKKK.....
      ...KWWWWWWK.....
      ...KWGGGWWK.....
      ...KWWWWWWKKKKK.
      ...KWGGGGWKcccK.
      ...KWWWWWWKcwcK.
      ...KWGGWWWKcccK.
      ...KWWWWWWKcwcK.
      .KKKKKKKKKKcccK.
      .KWWWWWWK.KcwcK.
      .KWGGGGWK.KKKKK.
      .KWWWWWWK.......
      .KWGGGWWK.......
      .KWWWWWWK.......
      .KKKKKKKK.......`,
      0,
      FLOOR,
    )
  else
    img.art(
      `
      .......KKKKKKKK.
      .......KWWWWWWK.
      .......KWGGGGWK.
      .......KWWWWWWK.
      .......KWGGWWWK.
      .......KWWWWWWK.
      ..KKKKKKKKKKKKK.
      ..KccccccK......
      ..KcwwwwcK......
      ..KccccccK......
      ..KcwwcccK......
      ..KccccccK......
      ..KKKKKKKK......`,
      0,
      FLOOR + 1,
    )
}
