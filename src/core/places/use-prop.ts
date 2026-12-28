import { expose, stat } from '../body'
import { REMEDIES } from '../constants'
import { has, narrate, open, toast, type Ctx } from '../context'
import {
  ERRANDS,
  errandAt,
  favorsOf,
  hear,
  LOST,
  noticeOf,
  noticesFrom,
  repairOf,
} from '../favors'
import { reachToilet } from '../incidents'
import { pass } from '../minute'
import { settleDown } from '../pastimes'
import { readBoard } from './look-around'
import { offers } from './offers'
import { pickUp } from './pick-up'
import { prose } from './prose'
import type { Prop, PropKind } from '../types'

const QUICK_TOILET = "You sit there for a while, for no reason. It's peaceful."

/** Things to look at. There is nothing else to do with them. */
const SIGHTS: ReadonlySet<PropKind> = new Set<PropKind>([
  'plant',
  'lifeboat',
  'puddle',
  'bunk',
  'locker',
  'washer',
  'cart',
  'shelf',
  'engine',
  'boiler',
  'pump',
  'controls',
  'workbench',
  'barrel',
])

/** What belongs to somebody with a secret, for whoever has got that far. */
const secretOf = (kind: PropKind) =>
  Object.values(LOST).find(({ secret }) => secret?.props === kind)!.secret!

export function useProp(c: Ctx, prop: Prop) {
  if (prop.isBroken) {
    open(c, 'broken')
    return hear(c, repairOf(c.s))
  }
  const errand = errandAt(c.s, prop)
  if (errand) return open(c, 'errand', errand.id)
  if (SIGHTS.has(prop.kind)) {
    return narrate(c, prose(c, prop.kind, prop.x + prop.y))
  }
  switch (prop.kind) {
    case 'waterFountain': {
      if (has(c, 'dark'))
        return toast(
          c,
          'No power, no pump, no water. The fountain gurgles sadly.',
        )
      pass(c, REMEDIES.fountain.minutes)
      if (c.s.result) return
      stat(c, 'hydration', REMEDIES.fountain.water)
      expose(c, c.s.outbreak)
      return toast(c, prose(c, 'fountain', c.s.clock))
    }
    case 'toilet': {
      return c.y.urgent?.kind === 'toilet'
        ? reachToilet(c)
        : narrate(c, QUICK_TOILET)
    }
    case 'bed':
    case 'wardrobe': {
      const home = c.s.ship.rooms.find(r => r.id === prop.roomId)
      if (home?.kind === 'playerCabin') return open(c, prop.kind)
      const key = prop.kind === 'bed' ? 'otherBed' : 'wardrobe'
      return narrate(c, prose(c, key, prop.x))
    }
    case 'buffetCounter': {
      return open(c, 'buffet')
    }
    case 'barCounter': {
      return open(c, 'bar')
    }
    case 'chair': {
      return offers(c, 'chair').length > 0
        ? open(c, 'seat', prop.id)
        : settleDown(c, 'chair', prop)
    }
    case 'deckChair': {
      return offers(c, 'deckChair').length > 0
        ? open(c, 'deckChair')
        : settleDown(c, 'deckChair', prop)
    }
    case 'table': {
      return offers(c, 'table').length > 0
        ? open(c, 'table')
        : narrate(c, prose(c, 'table', prop.x + prop.y))
    }
    case 'thing': {
      return pickUp(c, prop)
    }
    case 'portrait':
    case 'hats':
    case 'towels':
    case 'notes': {
      return narrate(c, secretOf(prop.kind).text)
    }
    case 'noticeBoard': {
      open(c, 'noticeBoard')
      for (const favor of favorsOf(c.s)) if (noticeOf(favor)) hear(c, favor)
      for (const task of noticesFrom(c.s, 'above')) hear(c, task)
      return
    }
    case 'rota': {
      const tasks = noticesFrom(c.s, 'below')
      narrate(
        c,
        readBoard(c) ?? prose(c, 'rota', prop.x + prop.y),
        ...tasks.map(({ id }) => ERRANDS[id]!.notice),
      )
      for (const task of tasks) hear(c, task)
      return
    }
    default: {
      return open(c, prop.kind, prop.id)
    }
  }
}
