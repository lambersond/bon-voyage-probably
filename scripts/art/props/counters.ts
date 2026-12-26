import { block } from './block'
import { JOIN, type Color } from '@/game/atlas'
import type { PropArt } from './types'

const { N, E, S, W } = JOIN

export const buffetCounter: PropArt = (img, join, v) => {
  block(img, join, {
    top: 's',
    lite: 'W',
    front: 'R',
    dark: 'r',
    rise: 4,
    face: 9,
  })
  if (!(join & S)) {
    const x0 = join & W ? 0 : 1
    const x1 = join & E ? 15 : 14
    for (let x = x0; x <= x1; x++) {
      if (x % 4 === 1) img.rect(x, 24, 1, 6, 'r')
      if (x % 4 !== 3) img.set(x, 23, 'Y')
      img.set(x, 22, 'Y')
    }
  }
  const foods = [
    `
    KKKKKKKKKKKK
    KPOPPOPPOPPK
    KOPPWPOPWPOK
    KPWPOPPPOPPK
    KPPOPPWPPOPK
    KKKKKKKKKKKK`,
    `
    KKKKKKKKKKKK
    KelReelleReK
    KlEeeleElleK
    KeelReleeleK
    KEleelRelElK
    KKKKKKKKKKKK`,
    `
    KKKKKKKKKKKK
    KYYYOYYYYOYK
    KYcYYOYcYYYK
    KOYYYYYYOYYK
    KYYOYcYYYYOK
    KKKKKKKKKKKK`,
  ]
  img.art(foods[v] ?? '', 2, 14)
}

export const barCounter: PropArt = (img, join, v) => {
  block(img, join, {
    top: 'w',
    lite: 'p',
    front: 'n',
    dark: 'K',
    rise: 4,
    face: 9,
  })
  if (!(join & S)) {
    const x0 = join & W ? 0 : 1
    const x1 = join & E ? 15 : 14
    img.rect(x0, 23, x1 - x0 + 1, 5, 'n')
    img.box(2, 23, 5, 5, 'w')
    img.box(9, 23, 5, 5, 'w')
    img.rect(x0, 29, x1 - x0 + 1, 1, 'Y')
  }
  if (v === 0) {
    img.art(
      `
      .e..R...
      .P.P....
      WWWWW...
      WPPPW...
      .WPW....
      ..W.....
      .WWW....`,
      3,
      10,
    )
    img.art('KKK\nKYK\nKYK\nKYK\nKKK', 11, 13)
  } else {
    img.art('.K.\nKEK\nKeK\nKeEK\nKcEK\nKeEK\nKKKK', 3, 8)
    img.art('.K.\nKOK\nKOOK\nKcOK\nKOOK\nKKKK', 9, 10)
  }
}

export const giftCounter: PropArt = (img, join, v) => {
  block(img, join, {
    top: 'c',
    lite: 'W',
    front: 'T',
    dark: 'N',
    rise: 4,
    face: 9,
  })
  if (!(join & S)) {
    const x0 = join & W ? 0 : 1
    const x1 = join & E ? 15 : 14
    for (let x = x0; x <= x1; x++) {
      if (x % 4 < 2) img.rect(x, 23, 1, 7, 'a')
    }
    img.rect(x0, 22, x1 - x0 + 1, 1, 'M')
  }
  const goods = [
    // Mugs.
    `
    .KKKKK......
    KWWWWWKK....
    KWRRWWKWK...
    KWRRWWKWKKK.
    KWWWWWKKYYYK
    KWWWWWKKYDYK
    .KKKKK.KYYYK
    ........KKK.`,
    // A snow globe and a postcard.
    `
    ..KKKK......
    .KiiWiK.....
    KiWiiiiKKKKK
    KiiWWiiKbbbK
    KiRRRRiKbYbK
    KKiiiiKKeeeK
    KrrrrrrKKKKK
    .KKKKKK.....`,
    // A folded shirt and a magnet.
    `
    ............
    KKKKKKKK....
    KPPWWPPK.KKK
    KPPPPPPKKOOK
    KPYPYPPKKOWK
    KPPPPPPKKOOK
    KMMMMMMK.KKK
    KKKKKKKK....`,
  ]
  img.art(goods[v] ?? '', 2, 12)
}

export const console: PropArt = (img, join, _v, f) => {
  block(img, join, {
    top: 'G',
    lite: 'g',
    front: 'N',
    dark: 'K',
    rise: 5,
    face: 8,
  })
  img.rect(2, 12, 7, 6, 'K')
  img.rect(3, 13, 5, 4, 'E')
  img.art(f ? '..l..\n.l.l.\nl...l' : '..l..\n..ll.\n..lll', 3, 13)
  const lamps: Color[] = f ? ['R', 'n', 'Y', 'e'] : ['n', 'R', 'Y', 'l']
  for (const [i, c] of lamps.entries())
    img.set(11 + (i % 2) * 2, 13 + (i >> 1) * 2, c)
  img.rect(10, 18, 4, 1, 's')
  img.rect(3, 19, 5, 1, 'g')
  if (!(join & S)) {
    img.rect(3, 25, 4, 3, 'G')
    img.rect(9, 25, 4, 3, 'G')
  }
}

export const stage: PropArt = (img, join) => {
  block(img, join, {
    top: 'o',
    lite: 'p',
    front: 'V',
    dark: 'K',
    rise: 4,
    face: 9,
  })
  const x0 = join & W ? 0 : 1
  const x1 = join & E ? 15 : 14
  const end = join & S ? 31 : 21
  for (let x = 3; x < 16; x += 4) img.rect(x, 12, 1, end - 12, 'w')
  if (!(join & N)) img.rect(x0, 12, x1 - x0 + 1, 1, 'p')
  if (!(join & S)) {
    for (let x = x0; x <= x1; x++) {
      if (x % 4 < 2) img.rect(x, 23, 1, 7, 'M')
      img.set(x, 23 + (x % 4 === 0 || x % 4 === 3 ? 0 : 1), 'Y')
    }
    img.art('.YY.\nYWWY', 6, 20)
  }
}
