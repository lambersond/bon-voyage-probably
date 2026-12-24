import { expose, stat } from '../body'
import { has, narrate, open, toast, type Ctx } from '../context'
import { reachToilet } from '../incidents'
import { pass } from '../minute'
import { offers } from './offers'
import { prose } from './prose'
import type { Prop } from '../types'

const QUICK_TOILET = 'You sit for a while, for no reason. It is peaceful.'

export function useProp(c: Ctx, prop: Prop) {
  switch (prop.kind) {
    case 'waterFountain': {
      if (has(c, 'dark')) return toast(c, 'The pump is off. It gurgles sadly.')
      pass(c, 2)
      if (c.s.result) return
      stat(c, 'hydration', 35)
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
    case 'table':
    case 'chair': {
      const here = offers(c, prop.kind)
      if (here.length > 0) return open(c, 'seat', prop.kind)
      return narrate(c, prose(c, prop.kind, prop.x + prop.y))
    }
    case 'plant':
    case 'lifeboat':
    case 'puddle': {
      return narrate(c, prose(c, prop.kind, prop.x + prop.y))
    }
    default: {
      return open(c, prop.kind, prop.id)
    }
  }
}
