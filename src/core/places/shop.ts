import { stat } from '../body'
import {
  carries,
  open,
  take,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { favorsOf } from '../favors'
import { inText, ITEMS, likenessOf, PRICE_LIST } from '../items'
import { leave, spend } from './offers'
import type { ItemId } from '../types'

const MINUTES = 2

/** They only copy keys that somebody is looking for. */
const isForSale = (c: Ctx, id: ItemId) =>
  id === 'copy'
    ? !carries(c, 'keys') &&
      favorsOf(c.s).some(f => f.isKnown && f.wants.includes('key'))
    : true

/** Everything on the shelf that is not in the bag yet. */
export const shopMenu = (c: Ctx): SceneChoice[] =>
  PRICE_LIST.filter(([id]) => !carries(c, id) && isForSale(c, id)).map(
    ([id, price]) => {
      const isPoor = c.s.stats.money < price
      const quality = likenessOf(id)
      const cost = quality ? `$${price}, ${quality}` : `$${price}`
      return {
        label: `Buy the ${inText(id)}`,
        hint: isPoor ? `You need $${price}` : `${cost}. ${ITEMS[id].note}`,
        disabled: isPoor,
        run: q => {
          stat(q, 'money', -price)
          spend(q, MINUTES)
          take(q, id)
          open(q, 'giftCounter', `sold:${id}`)
        },
      }
    },
  )

export const shopScenes: Record<string, SceneFn> = {
  /** arg is "sold:itemId" for whoever has just bought something. */
  giftCounter: (c, arg) => {
    const [, sold] = arg.split(':')
    return {
      pages: [
        sold
          ? `Sold: one ${inText(sold as ItemId)}. The receipt is longer than the voyage.`
          : 'The gift shop. Everything has an anchor on it, even the price tags.',
      ],
      choices: [...shopMenu(c), leave(sold ? "That's all" : 'Just looking')],
    }
  },
}
