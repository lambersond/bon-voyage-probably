import { Img } from '../img'
import { savePng } from '../png'
import { bigShip } from './big-ship'
import { cloud, openSea, ramp } from './scenery'
import { PICTURES } from '@/game/atlas'

export const drawTitle = () => {
  const { width, height, url } = PICTURES.title
  const img = new Img(width, height)
  const horizon = 112
  ramp(img, 0, horizon, ['B', 'b', 'b', 'i', 'c', 'P'])
  img.ellipse(206, 84, 21, 21, 'c')
  img.ellipse(206, 84, 17, 17, 'Y')
  cloud(
    img,
    24,
    66,
    [
      [0, -3, 6],
      [11, -7, 9],
      [24, -3, 7],
      [34, 0, 4],
      [-9, 0, 4],
    ],
    'W',
    'i',
  )
  cloud(
    img,
    196,
    50,
    [
      [0, -2, 5],
      [10, -5, 7],
      [21, -1, 5],
      [-8, 0, 3],
    ],
    'W',
    'i',
  )
  cloud(
    img,
    8,
    98,
    [
      [0, -2, 5],
      [12, -4, 6],
      [22, 0, 4],
    ],
    'W',
    'P',
  )
  openSea(img, horizon, ['b', 'B'], 'i', 'D', 21)
  // Nothing to worry about
  img.poly(
    [
      [216, 112],
      [220, 104],
      [223, 107],
      [227, 99],
      [232, 106],
      [236, 112],
    ],
    'W',
  )
  img.poly(
    [
      [227, 99],
      [232, 106],
      [236, 112],
      [226, 112],
    ],
    'b',
  )
  for (const [x, y, r] of [
    [84, 45, 3],
    [77, 41, 4],
    [68, 38, 5],
    [57, 36, 5],
  ] as const) {
    img.ellipse(x, y, r * 1.4, r, 's')
    img.ellipse(x + 1, y - 1, r, r * 0.6, 'W')
  }
  const ship = bigShip()
  const sy = 44
  // Reflection, broken into strips
  for (let y = 0; y < 18; y++)
    for (let x = 0; x < ship.w; x++) {
      const c = ship.get(x, ship.h - 2 - y * 2)
      const sway = Math.round(Math.sin(y * 1.3) * (1 + y / 7))
      if (c && y % 3 !== 2) {
        const deep = c === 'R' || c === 'K' || c === 'N' ? 'D' : 'b'
        img.set(22 + x + sway, sy + ship.h + y, deep)
      }
    }
  img.blit(ship, 22, sy)
  for (let x = 30; x < 206; x++) {
    const y = 135 + Math.round(Math.sin(x * 0.5) * 0.8)
    img.set(x, y, 'W')
    if (x % 7 < 4) img.set(x, y + 1, 'i')
  }
  for (const [x, y, r] of [
    [194, 134, 3],
    [199, 135, 2.5],
    [189, 132, 2],
    [205, 136, 2],
  ] as const)
    img.ellipse(x, y, r * 1.6, r, 'W')
  // Two gulls, one fin, one ring that nobody has asked about yet
  img.art('W..W\n.WW.', 118, 50)
  img.art('W...W\n.W.W.\n..W..', 176, 64)
  img.poly(
    [
      [30, 151],
      [38, 141],
      [40, 151],
    ],
    'G',
  )
  img.line(38, 141, 40, 150, 'g')
  img.rect(26, 151, 19, 1, 'i')
  img.art(
    `
    ..KKKKK..
    .KOOWOOK.
    KOWKKKWOK
    KWKBBBKWK
    KOWKKKWOK
    .KOOWOOK.
    iiKKKKKii
    .iiiiiii.`,
    208,
    145,
  )
  savePng(img, url)
}
