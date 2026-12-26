import { ITEMS } from './constants'
import type { ItemId } from '../types'

/** The name of a thing, to put after "the". */
export const inText = (id: ItemId) => {
  const { name } = ITEMS[id]
  return name.charAt(0).toLowerCase() + name.slice(1)
}

/** What makes a thing useful to anybody. Keys only fit one door. */
export const likenessOf = (id: ItemId) => {
  const { quality } = ITEMS[id]
  return quality === 'key' ? undefined : quality
}
