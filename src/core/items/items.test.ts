/** @jest-environment node */
import { describeTarget } from '../engine'
import { ITEMS } from './constants'
import { awake, visit, type Player } from '@/test-utils/player'
import { fits } from '@/test-utils/text-problems'
import type { Dir, Prop } from '../types'

const DIRS: Dir[] = ['up', 'down', 'left', 'right']

/** Drops a sticker where the player stands, who looks at nothing else. */
function dropSticker(p: Player) {
  while (describeTarget(p.state)) {
    p.act({ t: 'face', dir: DIRS.shift()! })
  }
  const { ship, player } = p.state
  const { x, y } = player
  const thing: Prop = {
    id: 'found',
    kind: 'thing',
    item: 'sticker',
    x,
    y,
    solid: false,
    roomId: 'home',
  }
  p.state = { ...p.state, ship: { ...ship, props: [...ship.props, thing] } }
  return ship.props
}

describe('the bag', () => {
  it('says what each thing is in one or two lines', () => {
    const things = Object.values(ITEMS)
    expect(things.filter(({ name }) => !fits(name, 24))).toEqual([])
    expect(things.filter(({ note }) => !fits(note, 64))).toEqual([])
  })

  it('holds what the player has taken', () => {
    const p = awake('bag')
    expect(p.state.bag).toEqual([])
    visit(p, p.props('wardrobe'), 'Wear the life jacket')
    expect(p.state.bag).toEqual(['jacket'])
    expect(p.events).toContainEqual({ t: 'item', id: 'jacket', got: true })
  })

  it('holds what lay on the floor, which is gone from there', () => {
    const p = awake('bag')
    const others = dropSticker(p)
    expect(describeTarget(p.state)).toBe('Pick up the visitor sticker')
    p.act({ t: 'interact' })
    expect(p.state.dialogue?.speaker).toBe('Visitor sticker')
    expect(p.state.bag).toEqual(['sticker'])
    expect(p.state.ship.props).toEqual(others)
  })

  it('holds one of each', () => {
    const p = awake('bag')
    p.state = { ...p.state, bag: ['sticker'] }
    dropSticker(p)
    p.act({ t: 'interact' })
    expect(p.state.bag).toEqual(['sticker'])
  })

  it('no longer holds what was given away', () => {
    const p = awake('bag')
    p.state = { ...p.state, bag: ['jacket', 'ice'] }
    visit(p, p.props('barCounter'), 'Hand over the iceberg')
    expect(p.state.bag).toEqual(['jacket'])
    expect(p.events).toContainEqual({ t: 'item', id: 'ice', got: false })
  })
})
