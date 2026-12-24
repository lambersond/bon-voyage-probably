import { Img } from '../img'
import { savePng } from '../png'
import { cloud, openSea, ramp } from './scenery'
import { smallShip } from './small-ship'
import { PICTURES, type Color } from '@/game/atlas'

export const drawIceberg = () => {
  const { width, height, url } = PICTURES.iceberg
  const img = new Img(width, height)
  const horizon = 104
  ramp(img, 0, horizon, ['D', 'B', 'B', 'b', 'b', 'i'])
  img.ellipse(30, 22, 11, 11, 'Y')
  img.ellipse(28, 20, 8, 8, 'c')
  const puffs = [
    [0, -3, 8],
    [15, -6, 10],
    [31, -3, 8],
    [-13, 0, 5],
  ] as [number, number, number][]
  cloud(img, 76, 40, puffs, 'W', 'i')
  cloud(img, 12, 62, puffs.slice(1), 'W', 'i')
  cloud(img, 206, 30, puffs, 'W', 'i')
  openSea(img, horizon, ['B', 'D'], 'b', 'N', 5)

  // Below the water: most of it
  img.poly(
    [
      [96, 108],
      [238, 108],
      [232, 128],
      [214, 146],
      [190, 160],
      [150, 160],
      [122, 142],
      [104, 124],
    ],
    'D',
  )
  img.poly(
    [
      [112, 110],
      [176, 110],
      [168, 134],
      [150, 152],
      [128, 136],
    ],
    'B',
  )
  img.poly(
    [
      [130, 110],
      [158, 110],
      [150, 128],
      [138, 124],
    ],
    'T',
  )

  // Above it: facets, lit from the left
  const facet = (c: Color, ...pts: [number, number][]) => img.poly(pts, c)
  facet(
    'b',
    [92, 107],
    [104, 84],
    [118, 74],
    [128, 50],
    [146, 26],
    [158, 14],
    [170, 30],
    [177, 50],
    [188, 72],
    [230, 72],
    [234, 88],
    [239, 107],
  )
  facet('W', [92, 107], [104, 84], [118, 74], [126, 88], [120, 107])
  facet('i', [118, 74], [126, 88], [120, 107], [142, 107], [140, 84], [128, 64])
  facet('W', [118, 74], [128, 50], [146, 26], [150, 48], [138, 74], [128, 84])
  facet('W', [146, 26], [158, 14], [160, 40], [150, 60], [146, 44])
  facet('i', [150, 60], [160, 40], [164, 66], [154, 96], [142, 107], [138, 78])
  facet('B', [158, 14], [170, 30], [177, 50], [172, 66], [164, 60], [160, 36])
  facet('b', [172, 66], [177, 50], [188, 72], [186, 90], [180, 100])
  facet('B', [164, 66], [174, 68], [182, 107], [156, 107])
  facet('D', [204, 80], [216, 82], [212, 107], [196, 107])
  facet('B', [216, 82], [230, 76], [239, 107], [212, 107])
  facet('i', [186, 78], [204, 80], [196, 107], [182, 107])
  facet('W', [184, 69], [230, 69], [233, 77], [218, 83], [206, 79], [188, 80])
  img.line(150, 60, 142, 107, 'b')
  img.line(128, 84, 138, 74, 'b')
  img.line(173, 66, 182, 106, 'D')
  img.line(118, 74, 126, 88, 'b')
  for (let x = 88; x < 240; x++) {
    const y = 107 + Math.round(Math.sin(x * 0.6) * 0.8)
    img.set(x, y, 'W')
    if (x % 6 < 3) img.set(x, y + 1, 'i')
  }

  // Someone has already claimed a chair
  img.art(
    `
    ......KKKKKKK............
    ....KKRRWWWRRKK..........
    ...KRRRWWWWWRRRK.........
    ..KRRRWWWWWWWRRRK........
    ..KKKKKKKKKKKKKKK........
    .........w...KKKK........
    .........w..KKKKKK.......
    .........w..KNbNbK.......
    .........w..KWOOWK.......
    .........w..KWWWWK...KK..
    .........w.KKWWWWKK.KoK..
    .........w.KKWWWWKKKoK...
    ...KKKKKKwKKKWWWWKKoK....
    ..KoWRRWWRRWKKWWKKoK.....
    ..KKKKKKKKKKOOKOOKK......
    ...K.K........K..K.......`,
    200,
    57,
  )
  img.blit(smallShip(), 10, 80)
  for (let x = 12; x < 72; x++) if (x % 5 < 3) img.set(x, 113, 'i')
  savePng(img, url)
}
