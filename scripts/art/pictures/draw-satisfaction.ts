import { Img } from '../img'
import { savePng } from '../png'
import { write } from './lettering'
import { drawGuest, GUESTS } from './satisfied-guests'
import { PICTURES } from '@/game/atlas'

const CHART = { x: 30, y: 2, w: 180, h: 52 } as const

/** Nothing for years, and then this. The line leaves the frame. */
const drawChart = (img: Img) => {
  const { x, y, w, h } = CHART
  img.rect(x, y, w, h, 'K')
  img.rect(x + 1, y + 1, w - 2, h - 2, 'o')
  img.rect(x + 1, y + 1, w - 2, 1, 'Y')
  img.rect(x + 4, y + 4, w - 8, h - 8, 'K')
  img.rect(x + 5, y + 5, w - 10, h - 10, 'c')
  write(img, 'GUEST SATISFACTION', x + 9, y + 8, 2)
  const floor = y + h - 10
  for (const up of [6, 12, 18]) img.rect(x + 11, floor - up, w - 20, 1, 's')
  img.rect(x + 10, floor - 21, 1, 22, 'G')
  img.rect(x + 10, floor, w - 19, 1, 'G')
  img.rect(x + 11, floor - 2, w - 41, 2, 'R')
  for (const bump of [24, 61, 107]) img.rect(x + bump, floor - 3, 5, 1, 'R')
  const [from, to] = [x + w - 31, x + w - 20]
  for (const [width, ink] of [
    [5, 'K'],
    [3, 'e'],
  ] as const)
    for (const dx of Array.from({ length: width }, (_, i) => i - width / 2))
      img.line(from + dx, floor - 1, to + dx, 0, ink)
}

const drawShrimp = (img: Img, x: number, y: number, isTurned: boolean) => {
  const rows = isTurned
    ? ['..KKKK..', '.KPPOPK.', 'KPOKKOPK', 'KPPKKPOK', '.KKRKKK.', '..KK....']
    : ['..KKKK..', '.KPOPPK.', 'KPOKKOPK', 'KOPKKPPK', '.KKKRKK.', '....KK..']
  img.art(rows.join('\n'), x, y)
}

/** Out since Tuesday, and warm. */
const drawTower = (img: Img, x: number, bottom: number) => {
  for (const [dx, up] of [
    [-18, 40],
    [16, 38],
  ] as const)
    for (const [row, bend] of [0, 1, 1, 0, -1, -1, 0].entries())
      img.rect(x + dx + bend, bottom - up + row * 2, 2, 2, 'l')
  for (const [level, reach] of [22, 16, 10].entries()) {
    const y = bottom - 4 - level * 14
    img.rect(x - 1, y - 14, 3, 14, 'K')
    img.rect(x, y - 14, 1, 14, 's')
    for (let left = x - reach; left + 7 <= x + reach + 1; left += 7)
      drawShrimp(img, left, y - 6, (left + level) % 2 === 0)
    img.rect(x - reach - 1, y, reach * 2 + 3, 4, 'K')
    img.rect(x - reach, y + 1, reach * 2 + 1, 2, 's')
    img.rect(x - reach, y + 1, reach * 2 + 1, 1, 'W')
  }
}

const drawCounter = (img: Img, y: number) => {
  img.rect(0, y, img.w, 1, 'K')
  img.rect(0, y + 1, img.w, 5, 'W')
  img.rect(0, y + 6, img.w, 2, 's')
  img.rect(0, y + 8, img.w, 1, 'K')
  img.rect(0, y + 9, img.w, img.h - y - 9, 'w')
  for (let x = 2; x < img.w; x += 24) {
    img.box(x, y + 13, 20, 58, 'n')
    img.rect(x + 1, y + 14, 18, 1, 'o')
  }
}

/** The best day that the buffet has ever had. */
export const drawSatisfaction = () => {
  const { width, height, url } = PICTURES.satisfaction
  const img = new Img(width, height, 'V')
  for (let x = 0; x < width; x += 16) img.rect(x, 0, 8, height, 'N')
  drawChart(img)
  for (const guest of GUESTS) drawGuest(img, guest)
  drawCounter(img, 98)
  drawTower(img, 120, 100)
  savePng(img, url)
}
