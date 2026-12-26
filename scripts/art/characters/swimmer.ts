import { Img } from '../img'
import { figure } from './figure'
import { player } from './player'
import { turnGreen, zombie } from './zombie'
import { CHAR_W, SWIM_SIZE } from '@/game/atlas'
import type { View } from './types'

/** Rows of the standing player that stay above the water: hat and face. */
const HEAD = 13

/** The row of the shoulders, where the rows below start. */
const SHOULDERS = 14

/** Width of a column in the rows below, with the gap to the next one. */
const COLUMN = SWIM_SIZE + 1

/**
 * Shoulders, arms and foam, painted over the head. The columns are floating
 * and the two frames of swimming. The arms stay as they are, only the foam
 * around them moves.
 */
const BODY: Record<View, string> = {
  front: `
    .....KK..........KK..... .....KK..........KK..... .....KK..........KK.....
    ....KMM..........MMK.... ....KMM..........MMK.... ....KMM..........MMK....
    ....KMMVMYMMMMMMVMMK.... ..i.KMMVMYMMMMMMVMMK.i.. ....KMMVMYMMMMMMVMMK....
    ....K11VMMMMMMaMV11K.... .iW.K11VMMMMMMaMV11K.Wi. ..iWK11VMMMMMMaMV11KWi..
    ....iW111WMMMMW111Wi.... ..iWiW111WMMMMW111WiWi.. .aiWiW111WMMMMW111WiWia.
    .....aiWWWiiiiWWWia..... ...aiWWWWWiiiiWWWWWia... ..aiiWWWWiWWWWiWWWWiia..
    ........................ .....aiiWWWWWWWWiia..... ....aaiiWWiiiiWWiiaa....
    ........................ ........aiiiiiia........ .......aaiiiiiiaa.......`,
  back: `
    .....KK..........KK..... .....KK..........KK..... .....KK..........KK.....
    ....KMM..........MMK.... ....KMM..........MMK.... ....KMM..........MMK....
    ....KMMVMMMMMMMMVMMK.... ....KMMVMMMMMMMMVMMK.... ....KMMVMMMMMMMMVMMK....
    ....K11VMYMMMMaMV11K.... ....K11VMYMMMMaMV11K.... ....K11VMYMMMMaMV11K....
    ....iW1WWMMMMMMWW1Wi.... ...WiW1WWMMMMMMWW1WiW... ....iW1WWMMMMMMWW1Wi....
    ......aiiWWWWWWiia...... ..iW..aiiWWWWWWiia..Wi.. ...iWWaiiWWWWWWiiaWWi...
    ........................ .ia.....aiWWWWia.....ai. ..iWa...aiiWWiia...aWi..
    ........................ ..........iWWi.......... .aa.......aWWa.......aa.`,
  side: `
    .................KK..... .................KK..... .................KK.....
    ................KMMK.... ................KMMK.... ................KMMK....
    .......KMMMVVMMMMYMK.... .......KMMMVVMMMMYMK.... .......KMMMVVMMMMYMK....
    ......W111VVVMYMMMMW.... ...i..W111VVVMYMMMMWi... ..i...W111VVVMYMMMMW....
    .....iWWWiWWWMMMMWWi.... ..iWWiWWWiWWWMMMMWWiWWi. ...iWiWWWiWWWMMMMWWiiWW.
    .......aaia.iWWWWia..... ...aiiaaia.iWWWWiaaiWWia ..aiiWaaiaiWWWWWiaaiiWia
    ........................ ........................ ........................
    ........................ ........................ ........................`,
}

/** The player in the water. `frame` 0 floats, 1 and 2 swim. */
export const swimmer = (view: View, frame: number, isGreen: boolean) => {
  const look = isGreen ? zombie(player) : player
  const body = new Img(3 * COLUMN, SWIM_SIZE)
    .art(BODY[view], 0, SHOULDERS)
    .crop(frame * COLUMN, 0, SWIM_SIZE, SWIM_SIZE)
  const img = new Img(SWIM_SIZE, SWIM_SIZE)
    .blit(figure(look, view, 0).crop(0, 0, CHAR_W, HEAD), 4, 3)
    .blit(body, 0, 0)
  return isGreen ? turnGreen(img, player) : img
}
