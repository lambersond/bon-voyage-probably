import { CLEAR, Img } from '../img'
import type { PropArt } from './types'

export const plant: PropArt = (img, _j, v) => {
  if (v === 0)
    img.art(
      `
      ...KK...KKK.....
      ..KeeK.KeeeK....
      ..KleeKeellKKK..
      .KKKleKelKKeeeK.
      KeeeKeeeKeellleK
      KelleeleeelKKKeK
      KeKKKlelelKKK.K.
      KeK.KeleleeeeK..
      .K.KeeKeKelleeK.
      ..KeleKeKKKeleK.
      ..KeeKKoKK.KeeK.
      ..KeK.KwK...KeK.
      ...K..KoK....K..
      ....KKKwKKKK....
      ...KRRRRRRRRK...
      ...KKKKKKKKKK...
      ....KORRRRrK....
      ....KORRRRrK....
      ....KORRRRrK....
      .....KRRRrK.....
      .....KKKKKK.....`,
      0,
      11,
    )
  else
    img.art(
      `
      ......KKKK......
      ...KKKeleeKKK...
      ..KeeleeeeeleK..
      .KeleePeeleeeeK.
      .KeePYPeeeePleK.
      KeleePeeleePYPeK
      KeeeeeleeeeePeeK
      KEeelePeeleeeEeK
      .KEeePYPeeeEEeK.
      .KEEeePeeeEEEK..
      ..KKEEEEEEEKK...
      ....KKKKKKKK....
      ...KBBBBBBBBK...
      ...KKKKKKKKKK...
      ....KbBBBBDK....
      ....KbBBBBDK....
      ....KWWWWWsK....
      .....KBBBDK.....
      .....KKKKKK.....`,
      0,
      13,
    )
}

export const helm: PropArt = img => {
  img.rect(5, 24, 6, 7, 'w')
  img.rect(6, 24, 1, 7, 'o')
  img.rect(3, 29, 10, 2, 'w')
  img.outline()
  const spokes: [number, number][] = [
    [7.5, 8],
    [7.5, 24],
    [-0.5, 16],
    [15.5, 16],
    [1.8, 10.3],
    [13.2, 10.3],
    [1.8, 21.7],
    [13.2, 21.7],
  ]
  const wheel = new Img(18, 32)
  wheel.ellipse(8.5, 16, 6.4, 6.4, 'o')
  wheel.ellipse(8.5, 16, 4.2, 4.2, CLEAR)
  for (const [x, y] of spokes) {
    const px = Math.min(15, Math.max(1, x + 1))
    wheel.line(8.5, 16, px, y, 'w')
    wheel.set(px, y, 'o')
  }
  wheel.ellipse(8.5, 16, 1.6, 1.6, 'Y')
  wheel.outline()
  img.blit(wheel.crop(1, 0, 16, 32), 0, 0)
}

export const noticeBoard: PropArt = img => {
  img.art(
    `
    KKKKKKKKKKKKKKKK
    KooooooooooooooK
    KoppppppppppppoK
    KopWWWpRppYYYpoK
    KopWsWppppYOYpoK
    KopWWWpWWWYYYpoK
    KopWsWpWsWppppoK
    KopWWWpWWWpaaaoK
    KoppppBpWWWatapK
    KopPPPpppppaaaoK
    KopPMPpiiiiipppK
    KopPPPpigggippoK
    KoppppppppppppoK
    KooooooooooooooK
    KKKKKKKKKKKKKKKK
    ..KwK......KwK..
    ..KwK......KwK..
    ..KwK......KwK..
    ..KwK......KwK..
    ..KKK......KKK..`,
    0,
    11,
  )
}

export const crate: PropArt = (img, _j, v) => {
  img.rect(0, 15, 16, 17, 'K')
  img.rect(1, 16, 14, 4, 'p')
  img.rect(2, 17, 12, 2, 'o')
  img.rect(1, 21, 14, 10, 'o')
  img.rect(3, 23, 10, 6, 'w')
  img.rect(1, 30, 14, 1, 'w')
  if (v === 0) {
    for (const [a, b] of [
      [3, 12],
      [12, 3],
    ] as const) {
      img.line(a, 23, b, 28, 'p')
      img.line(a, 24, b, 29, 'n')
    }
    return
  }
  img.rect(3, 22, 10, 7, 'c')
  img.box(3, 22, 10, 7, 'n')
  img.art('.R..R.\nRRRRRR\n.R..R.\n.R..R.', 5, 24)
}
