import { Img } from '../img'
import { newSheet, put, savePng } from '../png'
import { ITEM_ART } from './item-art'
import { ITEM_IDS, itemFrame, SHEETS } from '@/game/atlas'

export const drawItems = () => {
  const { items } = SHEETS
  const sheet = newSheet(items)
  for (const id of ITEM_IDS) {
    put(sheet, items, itemFrame(id), new Img(16, 16).art(ITEM_ART[id]))
  }
  savePng(sheet, items.url)
}
