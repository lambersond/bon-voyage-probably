import { CLEAR, Img } from '../img'
import { CHAR_H, CHAR_W } from '@/game/atlas'
import type { Look, View } from './types'

/** Which way the arms go in each walking frame. */
const SWING = [0, 1, -1]

/** Both arms point the way they are going. They sink a little on each step. */
const reachOut = (img: Img, o: Look, view: View, top: number, sink: number) => {
  if (view === 'side') {
    img.rect(2, top + 1, 6, 2, o.shirtShade)
    img.rect(0, top + 1 + sink, o.sleeve === 'long' ? 2 : 4, 2, o.skin)
    return
  }
  const [left, right] = o.wide ? [2, 11] : [3, 10]
  for (const x of [left, right]) {
    img.rect(x, top, 3, 2, o.shirt)
    if (view === 'front') img.rect(x, top + 2 + sink, 3, 3, o.skin)
  }
}

/** Draws one person: body first, then their own details over it. */
export const figure = (o: Look, view: View, frame: number) => {
  const img = new Img(CHAR_W, CHAR_H)
  const y = 6 - (o.tall ?? 0) + (frame ? 1 : 0)
  const ty = y + 7
  const x0 = o.wide ? 3 : 4
  const x1 = o.wide ? 12 : 11

  const leg = (x: number, w: number, bottom: number, near: boolean) => {
    const cloth = near ? o.legs : o.legShade
    const top = 17
    img.rect(x, top, w, bottom - top + 1, cloth)
    if (o.shorts) img.rect(x, 20, w, bottom - 19, near ? o.skin : o.shade)
    img.rect(x, bottom, w, 1, o.shoes)
  }

  if (view === 'side') {
    if (frame === 0) {
      leg(6, 4, 22, true)
      img.set(5, 22, o.shoes)
    } else {
      const near = frame === 1
      leg(8, 3, 21, !near)
      img.set(11, 21, o.shoes)
      leg(4, 3, 22, near)
      img.set(3, 22, o.shoes)
      img.rect(5, 17, 5, 3, o.legs)
    }
    img.rect(5, ty, o.wide ? 7 : 6, 18 - ty + 1, o.shirt)
    img.rect(o.wide ? 11 : 10, ty, 1, 18 - ty + 1, o.shirtShade)
    if (o.wide) img.rect(4, ty + 1, 1, 18 - ty, o.shirt)
  } else {
    const l = frame === 2 ? 21 : 22
    const r = frame === 1 ? 21 : 22
    leg(x0 + 1, 3, l, true)
    leg(x1 - 3, 3, r, true)
    img.rect(x0 + 1, 17, x1 - x0 - 1, 2, o.legs)
    img.rect(x0 + 1, ty, x1 - x0 - 1, 18 - ty + 1, o.shirt)
  }

  if (o.coat) {
    const c = o.coat
    const cs = o.coatShade ?? o.coat
    if (view === 'side') {
      img.rect(5, 17, 6, 4, c)
      img.set(4, 20, c)
      img.rect(10, 17, 1, 4, cs)
    } else {
      img.rect(x0 + 1, 17, x1 - x0 - 1, 4, c)
      img.rect(x0, 19, x1 - x0 + 1, 2, c)
      img.rect(x0, 19, 1, 2, cs)
      img.rect(x1, 19, 1, 2, cs)
    }
  }

  // Arms swing against the legs.
  const swing = SWING[frame] ?? 0
  const arm = (x: number, w: number, dy: number, near: boolean) => {
    const cloth = near ? o.shirt : o.shirtShade
    const top = ty + dy
    const len = o.sleeve === 'long' ? 4 : 2
    img.rect(x, top, w, 5, near ? o.skin : o.shade)
    img.rect(x, top, w, len, cloth)
  }
  if (o.isReaching) reachOut(img, o, view, ty, frame & 1)
  else if (view === 'side') {
    const ax = 7 + swing * 2
    img.rect(ax, ty + 1, 2, 5, o.skin)
    img.rect(ax, ty + 1, 2, o.sleeve === 'long' ? 4 : 2, o.shirtShade)
  } else {
    arm(x0 - 1, 2, -swing, true)
    arm(x1, 2, swing, true)
  }

  // Head
  img.rect(4, y, 8, 7, o.skin)
  img.set(4, y, CLEAR)
  img.set(11, y, CLEAR)
  img.set(4, y + 6, CLEAR)
  img.set(11, y + 6, CLEAR)
  const hair = o.hair
  if (view === 'front') {
    if (hair) {
      img.rect(5, y - 1, 6, 1, hair)
      img.rect(4, y, 8, 2, hair)
      img.rect(4, y + 2, 1, 2, hair)
      img.rect(11, y + 2, 1, 2, hair)
    }
  } else if (view === 'back') {
    if (hair) {
      img.rect(5, y - 1, 6, 1, hair)
      img.rect(4, y, 8, 5, hair)
      img.rect(5, y + 5, 6, 1, hair)
    }
    img.rect(5, y + 6, 6, 1, o.shade)
  } else {
    img.rect(3, y + 3, 1, 3, o.skin)
    if (hair) {
      img.rect(5, y - 1, 6, 1, hair)
      img.rect(4, y, 8, 2, hair)
      img.rect(8, y + 2, 4, 3, hair)
      img.rect(9, y + 5, 3, 1, hair)
    }
    img.set(8, y + 4, o.shade)
  }
  o.shape?.(img, view, y, frame)
  img.outline()

  // Lines inside the outline that separate arms and legs from the body.
  if (view !== 'side') {
    const s = o.shirtShade
    img.rect(x0 + 1, ty + 1, 1, 4, s)
    img.rect(x1 - 1, ty + 1, 1, 4, s)
    if (!o.coat) img.rect(7, 19, 2, 1, 'K')
  }
  if (view === 'front' && !o.noEyes) {
    img.rect(6, y + 3, 1, 2, 'K')
    img.rect(9, y + 3, 1, 2, 'K')
  }
  if (view === 'side' && !o.noEyes) img.rect(5, y + 3, 1, 2, 'K')
  o.detail?.(img, view, y, frame)
  return img
}
