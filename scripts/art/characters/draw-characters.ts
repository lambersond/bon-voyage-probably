import { newSheet, savePng } from '../png'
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
import { bartender, cook, musician, steward } from './service-crew'
import { swimmer } from './swimmer'
import {
  charFrame,
  DIRS,
  frameRect,
  SHEETS,
  SPRITES,
  swimFrame,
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
  passengerA,
  passengerB,
  passengerC,
  passengerD,
  cabinMate,
}

const VIEWS: Record<Dir, View> = {
  down: 'front',
  up: 'back',
  left: 'side',
  right: 'side',
}

export const drawCharacters = () => {
  const spec = SHEETS.characters
  const sheet = newSheet(spec)
  for (const sprite of SPRITES)
    for (const dir of DIRS)
      for (const frame of [0, 1, 2] as const) {
        const img = figure(LOOKS[sprite], VIEWS[dir], frame)
        const r = frameRect(spec, charFrame(sprite, dir, frame))
        sheet.blit(img, r.x, r.y, dir === 'right')
      }
  savePng(sheet, spec.url)
}

export const drawSwimmer = () => {
  const spec = SHEETS.swimmer
  const sheet = newSheet(spec)
  for (const dir of DIRS)
    for (const frame of [0, 1, 2] as const) {
      const r = frameRect(spec, swimFrame(dir, frame))
      sheet.blit(swimmer(VIEWS[dir], frame), r.x, r.y, dir === 'right')
    }
  savePng(sheet, spec.url)
}
