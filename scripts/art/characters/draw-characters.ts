import { newSheet, savePng } from '../png'
import { deckhand, engineer, launderer, mechanic } from './below-deck'
import { figure } from './figure'
import { captain, doctor, officer } from './officers'
import {
  cabinMate,
  passengerA,
  passengerB,
  passengerC,
  passengerD,
} from './passengers'
import { player } from './player'
import { bartender, clerk, cook, musician, steward } from './service-crew'
import { swimmer } from './swimmer'
import { zombie } from './zombie'
import {
  charFrame,
  DIRS,
  frameRect,
  SHEETS,
  SPRITES,
  swimFrame,
  type Sheet,
} from '@/game/atlas'
import type { Look, View } from './types'
import type { Dir, SpriteKind } from '@/core/types'

const LOOKS: Record<SpriteKind, Look> = {
  player,
  captain,
  officer,
  doctor,
  cook,
  bartender,
  steward,
  musician,
  clerk,
  passengerA,
  passengerB,
  passengerC,
  passengerD,
  cabinMate,
  engineer,
  mechanic,
  launderer,
  deckhand,
}

const VIEWS: Record<Dir, View> = {
  down: 'front',
  up: 'back',
  left: 'side',
  right: 'side',
}

const drawPeople = (spec: Sheet, lookOf: (sprite: SpriteKind) => Look) => {
  const sheet = newSheet(spec)
  for (const sprite of SPRITES)
    for (const dir of DIRS)
      for (const frame of [0, 1, 2] as const) {
        const img = figure(lookOf(sprite), VIEWS[dir], frame)
        const r = frameRect(spec, charFrame(sprite, dir, frame))
        sheet.blit(img, r.x, r.y, dir === 'right')
      }
  savePng(sheet, spec.url)
}

export const drawCharacters = () => {
  drawPeople(SHEETS.characters, sprite => LOOKS[sprite])
  drawPeople(SHEETS.zombies, sprite => zombie(LOOKS[sprite]))
}

export const drawSwimmer = () => {
  const spec = SHEETS.swimmer
  const sheet = newSheet(spec)
  for (const isGreen of [false, true])
    for (const dir of DIRS)
      for (const frame of [0, 1, 2] as const) {
        const img = swimmer(VIEWS[dir], frame, isGreen)
        const r = frameRect(spec, swimFrame(dir, frame, isGreen))
        sheet.blit(img, r.x, r.y, dir === 'right')
      }
  savePng(sheet, spec.url)
}
