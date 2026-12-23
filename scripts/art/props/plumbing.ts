import type { PropArt } from './types'

export const waterFountain: PropArt = (img, _j, _v, f) => {
  img.art(
    `
    ....KKKKKKKK....
    ...KbiibbbbBK...
    ...KbibbbbbBK...
    ...KbibbbbbBK...
    ...KBBBBBBBDK...
    ...KbibbbbbBK...
    ...KbibbbbbBK...
    ...KbbbbbbbBK...
    ....KBBBBBDK....
    ..KKKKKKKKKKKK..
    ..KWWWWWWWWWsK..
    ..KWWWWWWWWWsK..
    ..KWWBBWWRRWsK..
    ..KWKKKKKKKKsK..
    ..KWKGGGGGGKsK..
    ..KWKGGGGGGKsK..
    ..KWKGGWWGGKsK..
    ..KWKsssssKKsK..
    ..KWWWWWWWWWsK..
    ..KWWtWWWWWWsK..
    ..KWtttWWWWWsK..
    ..KWWtWWWWWWsK..
    ..KsssssssssgK..
    ..KKKKKKKKKKKK..`,
    0,
    7,
  )
  img.set(6, 20, 'b')
  img.set(6, f ? 22 : 21, 'i')
  if (f) img.art('W.\n.W', 7, 10)
  else img.art('.W\nW.', 7, 12)
}

export const sink: PropArt = img => {
  img.art(
    `
    ..KKKKKKKKKKKK..
    ..KggggggggggK..
    ..KgiiiiiiiigK..
    ..KgiiiiWiiigK..
    ..KgiiiWiiiigK..
    ..KgiiWiiiiigK..
    ..KgiiiiiiiigK..
    ..KggggggggggK..
    ..KKKKKKKKKKKK..
    ................
    ......KKKK......
    .KKKKKKggKKKKKK.
    KWWWWWWggWWWPPWK
    KWsssssgKsssPPWK
    KWsaaattKtttasWK
    KWsattttttttasWK
    KWWssssssssssWWK
    .KWWWWWWWWWWWWK.
    ..KKsWWWWWWsKK..
    ....KKsWWsKK....
    .....KsWWsK.....
    .....KsWWsK.....
    .....KKKKKK.....`,
    0,
    8,
  )
}

export const toilet: PropArt = img => {
  img.art(
    `
    ....KKKKKKKK....
    ...KWWWWWWWWK...
    ...KWWWWWWggK...
    ...KWWWWWWWWK...
    ...KWsssssssK...
    ...KKKKKKKKKK...
    ..KWWWWWWWWWWK..
    .KWWsKKKKKKsWWK.
    .KWsKtttttTKsWK.
    .KWsKtaatttKsWK.
    .KWsKttttttKsWK.
    .KWWsKKKKKKsWWK.
    ..KWWssssssWWK..
    ...KWWWWWWWWK...
    ....KsWWWWsK....
    ....KsWWWWsK....
    ...KssssssssK...
    ...KKKKKKKKKK...`,
    0,
    14,
  )
}
