import { CHAR_H, CHAR_OFFSET, charFrame, SHEETS, TILE } from '../atlas'
import { STEP_MS } from '../walker/constants'
import { NECK_DEEP, SINK } from './constants'
import { WHITE } from './light'
import { People } from './people'
import {
  createGame,
  isOpenAir,
  roomAt,
  type Dir,
  type Npc,
  type Ship,
} from '@/core'
import type Phaser from 'phaser'

const { ship } = createGame('deck')
const [guest] = ship.npcs
const NIGHT = 0x22_33_66

/** The few things that a real picture does for a person. */
const makeImage = () => {
  const image = {
    x: 0,
    y: 0,
    alpha: 1,
    visible: true,
    depth: 0,
    tint: 0,
    key: '',
    frame: -1,
    crop: [] as number[],
    setOrigin: () => image,
    setDepth: (depth: number) => Object.assign(image, { depth }),
    setTint: (tint: number) => Object.assign(image, { tint }),
    setAlpha: (alpha: number) => Object.assign(image, { alpha }),
    setTexture: (key: string, frame: number) =>
      Object.assign(image, { key, frame }),
    setCrop: (...crop: number[]) => Object.assign(image, { crop }),
    setPosition: (x: number, y: number) => Object.assign(image, { x, y }),
    setVisible: (visible: boolean) => Object.assign(image, { visible }),
  }
  return image
}

/** The ship after something has become of the first person aboard. */
const change = (aboard: Ship, changes: Partial<Npc>): Ship => ({
  ...aboard,
  npcs: aboard.npcs.map((npc, i) => (i === 0 ? { ...npc, ...changes } : npc)),
})

/** The people of a ship, and what may become of the first of them. */
const setUp = ({
  isCalm = false,
  clarity = () => 1,
}: { isCalm?: boolean; clarity?: (roomId: string) => number } = {}) => {
  const people = new People(scene, ship)
  const sprite = people.sprites[0]!
  const image = sprite.image as unknown as ReturnType<typeof makeImage>
  let now = ship
  const show = (ms = 0) =>
    people.update(
      { ship: now, deck: now.decks[0], tint: NIGHT, fog: { clarity }, isCalm },
      ms,
    )
  const become = (changes: Partial<Npc>) => {
    now = change(now, changes)
    return people.follow(now)
  }
  show()
  return { sprite, image, show, become }
}

const scene = { add: { image: makeImage } } as unknown as Phaser.Scene

/** Where a picture has to be, for somebody on a tile. */
const on = (x: number, y: number) => ({
  x: x * TILE + CHAR_OFFSET.dx,
  y: y * TILE + CHAR_OFFSET.dy,
})

const spotOf = (i: number) => ({
  x: i % ship.width,
  y: Math.floor(i / ship.width),
})

describe('game/deck/people', () => {
  const { x, y, sprite: look, facing } = guest!
  /** Standing and walking. */
  const framesOf = (dir: Dir) =>
    ([0, 1, 2] as const).map(step => charFrame(look, dir, step))

  it('should show everybody where they stand', () => {
    const { image } = setUp()
    expect(image).toMatchObject(on(x, y))
    expect(image.key).toBe(SHEETS.characters.key)
    expect(image.frame).toBe(charFrame(look, facing))
  })

  it('should take longer for a step than the player', () => {
    const { image, show, become } = setUp()
    become({ x: x + 1, facing: 'right' })
    show(STEP_MS * 0.75)
    expect(image).toMatchObject(on(x + 0.5, y))
    expect(image.key).toBe(SHEETS.characters.key)
    expect(image.frame).not.toBe(charFrame(look, 'right'))
    show(STEP_MS * 0.75)
    expect(image).toMatchObject(on(x + 1, y))
    expect(image.frame).toBe(charFrame(look, 'right'))
  })

  it('should look where they go, and turn to the player only then', () => {
    const { image, show, become } = setUp()
    become({ x: x + 1, facing: 'up' })
    show(STEP_MS)
    expect(framesOf('right')).toContain(image.frame)
    show(STEP_MS)
    expect(image.frame).toBe(charFrame(look, 'up'))
  })

  it('should go on from where they are, but not from far behind', () => {
    const { image, show, become } = setUp()
    become({ x: x + 1 })
    show(STEP_MS * 0.75)
    become({ x: x + 2 })
    show()
    expect(image).toMatchObject(on(x + 0.5, y))
    become({ x: x + 3 })
    show()
    expect(image).toMatchObject(on(x + 2, y))
  })

  it('should be there at once when more than a step has gone by', () => {
    const { image, show, become } = setUp()
    become({ x: x + 3, y: y + 2 })
    show()
    expect(image).toMatchObject(on(x + 3, y + 2))
  })

  it('should look at the player until they turn by themselves', () => {
    const { sprite, image, show, become } = setUp()
    sprite.facing = 'left'
    become({ undead: 'cured' })
    show()
    expect(image.frame).toBe(charFrame(look, 'left'))
    become({ facing: 'up' })
    show()
    expect(image.frame).toBe(charFrame(look, 'up'))
  })

  it('should be dark at night out in the open, but not indoors', () => {
    const { image, show, become } = setUp()
    expect(image.tint).toBe(WHITE)
    const outside = ship.npcs.find(npc => isOpenAir(ship, npc.x, npc.y))!
    become({ x: outside.x, y: outside.y })
    show()
    expect(image.tint).toBe(NIGHT)
  })

  it('should stand in front of whoever is further up', () => {
    const { image, show, become } = setUp()
    const { depth } = image
    become({ y: y + 1 })
    show(STEP_MS * 2)
    expect(image.depth).toBeGreaterThan(depth)
  })

  it('should be in the pool up to the neck, as far as the rim', () => {
    const { tiles } = ship
    const { image, show, become } = setUp()
    const rows = () => image.crop.at(-1)
    expect(rows()).toBe(CHAR_H)
    const wet = tiles.findIndex(
      (tile, i) => tile === 'pool' && tiles[i + 1] !== 'pool',
    )
    const top = on(0, spotOf(wet).y).y
    become(spotOf(wet))
    show()
    expect(image.y).toBe(top + SINK)
    become(spotOf(wet + 1))
    show(STEP_MS / 2)
    expect(rows()).toBe(NECK_DEEP)
    expect(image.y).toBe(top + SINK)
    show(STEP_MS / 2)
    expect(rows()).toBe(CHAR_H)
    expect(image.y).toBe(top)
  })

  it('should fade in from a room that nobody has seen', () => {
    const { tiles, rooms, width } = ship
    const cabin = rooms.find(({ kind }) => kind === 'playerCabin')!
    const clarity = (id: string) => (id === cabin.id ? 0 : 1)
    const doorBeside = (i: number) =>
      [i - width, i + width, i - 1, i + 1].find(at => tiles[at] === 'door')
    const inside = tiles.findIndex((_, i) => {
      const spot = spotOf(i)
      return roomAt(ship, spot.x, spot.y) === cabin && doorBeside(i)
    })
    const { image, show, become } = setUp({ clarity })
    become(spotOf(inside))
    show()
    expect(image.alpha).toBe(0)
    become(spotOf(doorBeside(inside)!))
    show(STEP_MS * 0.75)
    expect(image.alpha).toBeCloseTo(0.5)
    show(STEP_MS)
    expect(image.alpha).toBe(1)
  })

  it('should flicker before somebody is a zombie', () => {
    const { image, show, become } = setUp()
    become({ undead: 'roaming' })
    const seen = new Set<string>()
    for (let n = 0; n < 6; n++) {
      show(200)
      seen.add(image.key)
    }
    expect(seen).toEqual(new Set([SHEETS.characters.key, SHEETS.zombies.key]))
    expect(image.key).toBe(SHEETS.zombies.key)
  })

  it('should not flicker for those who want less motion', () => {
    const { image, show, become } = setUp({ isCalm: true })
    become({ undead: 'roaming' })
    show(200)
    expect(image.key).toBe(SHEETS.zombies.key)
    become({ undead: 'cured' })
    show(200)
    expect(image.key).toBe(SHEETS.characters.key)
  })

  it('should say who has just leaned in', () => {
    const { image, become } = setUp()
    expect(become({ undead: 'roaming' })).toEqual([])
    expect(become({ undead: 'leaning' })).toMatchObject([{ image }])
  })

  it('should say so again as a voyage goes on', () => {
    const saved = change(ship, { undead: 'leaning' })
    expect(new People(scene, saved).follow(saved)).toHaveLength(1)
  })
})
