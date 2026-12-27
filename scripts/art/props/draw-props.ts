import { Img } from '../img'
import { newSheet, put, savePng } from '../png'
import { bed, towelAnimal, wardrobe } from './cabin'
import {
  barCounter,
  buffetCounter,
  console,
  giftCounter,
  stage,
} from './counters'
import { bunk, cart, locker, rota, shelf, washer } from './crew-quarters'
import { crate, helm, noticeBoard, plant } from './decoration'
import { iceChunk, puddle } from './hazards'
import { barrel, boiler, controls, engine, pump, workbench } from './machines'
import { sink, toilet, waterFountain } from './plumbing'
import { lifeboat, lifeRing, medBed, medCabinet } from './safety'
import { chair, deckChair, table } from './seating'
import { hats, notes, portrait, towels } from './secrets'
import { thing } from './thing'
import {
  JOIN,
  PROP_H,
  PROP_SPECS,
  PROP_W,
  propFrame,
  SHEETS,
} from '@/game/atlas'
import type { PropArt } from './types'
import type { PropKind } from '@/core/types'

const { E, W } = JOIN

const PROP_ART: Record<PropKind, PropArt> = {
  bed,
  wardrobe,
  table,
  chair,
  buffetCounter,
  barCounter,
  giftCounter,
  waterFountain,
  sink,
  toilet,
  deckChair,
  lifeRing,
  lifeboat,
  medCabinet,
  medBed,
  stage,
  plant,
  helm,
  console,
  noticeBoard,
  towelAnimal,
  crate,
  puddle,
  iceChunk,
  thing,
  portrait,
  hats,
  towels,
  notes,
  bunk,
  locker,
  rota,
  washer,
  cart,
  shelf,
  engine,
  boiler,
  pump,
  controls,
  workbench,
  barrel,
}

/** The ways a prop can join its neighbors, by how many sides it looks at. */
const JOINS = {
  0: [0],
  2: [0, E, W, E | W],
  4: Array.from({ length: 16 }, (_, i) => i),
} as const

export const drawProps = () => {
  const spec = SHEETS.props
  const sheet = newSheet(spec)
  for (const kind of Object.keys(PROP_SPECS) as PropKind[]) {
    const s = PROP_SPECS[kind]
    for (const join of JOINS[s.joins])
      for (let variant = 0; variant < s.variants; variant++)
        for (let anim = 0; anim < s.anim; anim++) {
          const img = new Img(PROP_W, PROP_H)
          PROP_ART[kind](img, join, variant, anim)
          put(sheet, spec, propFrame(kind, { join, variant, anim }).frame, img)
        }
  }
  savePng(sheet, spec.url)
}
