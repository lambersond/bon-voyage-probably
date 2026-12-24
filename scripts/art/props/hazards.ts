import type { PropArt } from './types'

export const puddle: PropArt = (img, _j, v) => {
  img.art(
    `
    .....KKKKK......
    ..KKKeeeeeKKK...
    .KeeelllleeeeK..
    KeellllllllleeK.
    KelYYlllllYlleK.
    KellYllOlllllleK
    KeellllllYYllleK
    .KeeelllllYleeK.
    ..KKeeeeleeeKK..
    ....KKKKKKKK....`,
    0,
    20,
  )
  if (v === 1) img.recolor({ e: 'B', l: 'b', Y: 'i', O: 'i' })
  if (v === 2)
    img.art(
      `
      .....KK.....
      ....KYYK....
      ....KYYK....
      ...KYYYYK...
      ...KYKKYK...
      ...KYKKYK...
      ..KYYKKYYK..
      ..KYYYYYYK..
      ..KYYKKYYK..
      .KYYYYYYYYK.
      .KOOOOOOOOK.
      .KKKKKKKKKK.`,
      2,
      12,
    )
}

export const iceChunk: PropArt = (img, _j, v) => {
  if (v === 0)
    img.art(
      `
      ..........K.....
      .........KWK....
      ....K...KWWiK...
      ...KWK..KWWiK...
      ...KWWKKWWWibK..
      ..KWWWiKWWWibK..
      ..KWWWibWWiibbK.
      .KWWWiibWWibbBK.
      .KWWiibbWiibBBK.
      KWWWibbWWibbBBBK
      KWiiibbWiibBBBBK
      KiiibbBiibbBBBDK
      KibbbBBbbbBBBDDK
      .KbbBBBbBBBBDDK.
      ..KKKKKKKKKKKK..`,
      0,
      16,
    )
  else
    img.art(
      `
      .....KK.........
      ....KWWKK.......
      ...KWWWWiK......
      ..KWWWWibbK.K...
      ..KWWWiibbKKWK..
      .KWWWWibbBKWWiK.
      .KWWiibbBBKWibK.
      KWiiibbbBBKiibBK
      KiibbbBBBDKibBBK
      .KbbBBBBDDKbBBDK
      ..KKKKKKKKKKKKK.`,
      0,
      20,
    )
}
