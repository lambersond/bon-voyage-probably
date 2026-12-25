import { Img } from '../img'
import { figure } from './figure'
import { player } from './player'
import { CHAR_W, SWIM_SIZE } from '@/game/atlas'
import type { View } from './types'

/** Rows of the standing player that stay above the water: hat and face. */
const HEAD = 13

/** Width of a column in the rows below, with the gap to the next one. */
const COLUMN = SWIM_SIZE + 1

/**
 * Arms, shoulders and foam, painted over the head. The columns are at rest and
 * the strokes. From the front and from behind there is only one stroke, because
 * the other is its mirror image. `top` is where the first row goes.
 */
const BODY: Record<View, { top: number; rows: string }> = {
  front: {
    top: 11,
    rows: `
    ........................ ...K....................
    ........................ ..KMM...................
    ........................ ..KMYMM..........MK...a.
    .....KK..........KK..... ..KMMMM..........MMK.ia.
    ....KMM..........MMK.... ..KMMMM..........MYMKWi.
    ....KMMVMYMMMMMMVMMK.... ..K111MKK111111KMMMMWWi.
    ....K11VMMMMMMaMV11K.... ..K111KMMMYMMMaMMMMMWia.
    ....iW111WMMMMW111Wi.... ...K111KWWMMMMMWWWWWia..
    .....aiWWWiiiiWWWia..... ....K111KiWWWWWiiaaa....
    ........................ .....K111Ka.............
    ........................ ....iW111Wi.............
    ........................ .....aiWWWia............`,
  },
  back: {
    top: 1,
    rows: `
    ........................ ..............KK........
    ........................ .............K11KK......
    ........................ ............iW1111K.....
    ........................ ............aWWW111K....
    ........................ ................K111K...
    ........................ .................K11K...
    ........................ ..................K11K..
    ........................ ..................K11K..
    ........................ ..................K11K..
    ........................ ...................MMK..
    ........................ ....................MK..
    ........................ ...................MMK..
    ........................ ......K..........MMMMK..
    .....KK..........KK..... .....KMMK222222KVMMYMK..
    ....KMM..........MMK.... ....KMMMMMMMMMMMVMMMMK..
    ....KMMVMMMMMMMMVMMK.... ....KMYMMMMMYMMMMVMMW...
    ....K11VMYMMMMaMV11K.... ....iWMMMMMMMMMaMMMWi...
    ....iW1WWMMMMMMWW1Wi.... .....iWWMMMYMMMMWWi.....
    ......aiiWWWWWWiia...... .......iWWWWWWWWWia.....
    ........................ .......iW11WaiWWi.......
    ........................ ........W11Wi.ia........
    ........................ ........iWWi............`,
  },
  side: {
    top: 12,
    rows: `
    ........................ ..KKKK.................. ................KKKKK...
    ........................ .K1111K.........KKK..i.. ...KKV.........KMM11K...
    .................KK..... K1111MMK........MMMK.Wi. ..K12V........KMMMK11K..
    ................KMMK.... K11KKMMMK.......MYMMKWWi .K112K.......KMMMK.K11K.
    .......KMMMVVMMMMYMK.... K11K.KMMMKKKKMMMMMMaMWi. K112K.KKKKKKKMMMVVMK11K.
    ......W111VVVMYMMMMW.... K11K..KMMYMMMVMMMMYMMWWi K12K..WMMMMMMMMMYMW11Wa.
    .....iWWWiWWWMMMMWWi.... W11W..WWMMMMMVMMMMMMWWia W12W.WWWWMMYMMMMMMMWWWia
    .......aaia.iWWWWia..... iWWi.aiWWWMMWWWaaiWWWia. iWWi..aiWWWWWaaWWWWWiia.`,
  },
}

/** The player in the water. `frame` 0 treads water, 1 and 2 are strokes. */
export const swimmer = (view: View, frame: number) => {
  const { top, rows } = BODY[view]
  const isMirrored = frame === 2 && view !== 'side'
  const column = isMirrored ? 1 : frame
  const body = new Img(3 * COLUMN, SWIM_SIZE)
    .art(rows, 0, top)
    .crop(column * COLUMN, 0, SWIM_SIZE, SWIM_SIZE)
  return new Img(SWIM_SIZE, SWIM_SIZE)
    .blit(figure(player, view, frame).crop(0, 0, CHAR_W, HEAD), 4, 3)
    .blit(body, 0, 0, isMirrored)
}
