import { ITEMS, type ItemId } from '@/core'

export const ITEM_IDS = Object.keys(ITEMS) as ItemId[]
export const itemFrame = (id: ItemId) => ITEM_IDS.indexOf(id)
