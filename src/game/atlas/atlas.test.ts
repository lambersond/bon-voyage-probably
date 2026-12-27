import {
  BLOB_MASKS,
  charFrame,
  DIRS,
  emoteFrame,
  EMOTES,
  FACE_STYLES,
  frameRect,
  iconFrame,
  ICONS,
  ITEM_IDS,
  itemFrame,
  JOIN,
  PROP_SPECS,
  propFrame,
  SHEETS,
  shipPropFrame,
  shipTiles,
  SPRITES,
  swimFrame,
  TILE_ANIM_FRAMES,
  tileFrame,
  tileIndex,
  type CapSide,
} from '.'
import { generateShip, type Prop, type PropKind } from '@/core'

const { N, E, S, W } = JOIN
const BOOLS = [false, true]
const CAPS: CapSide[] = ['open', 'face', 'cap']
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i)

/** Every tile frame the drawing script fills, by explicit variant. */
const allTileFrames = () => [
  ...upTo(TILE_ANIM_FRAMES).flatMap(f => [
    ...upTo(16).flatMap(ship =>
      upTo(ship & N ? 4 : 1).flatMap(ends =>
        upTo(8).map(pos => tileIndex.sea(ship, ends, pos, f)),
      ),
    ),
    ...BLOB_MASKS.flatMap(mask =>
      upTo(4).map(pos => tileIndex.pool(mask, pos, f)),
    ),
  ]),
  ...upTo(16).flatMap(join => [
    ...upTo(2).map(v => tileIndex.hull(join, v)),
    ...upTo(8).map(pos => tileIndex.railing(join, pos)),
    ...BOOLS.map(shade => tileIndex.carpet(join, shade)),
  ]),
  ...BOOLS.flatMap(shade => [
    ...upTo(8).map(pos => tileIndex.deck(pos, shade)),
    ...upTo(2).map(v => tileIndex.floor(v, shade)),
    tileIndex.tileFloor(shade),
    tileIndex.crewFloor(shade),
  ]),
  ...BOOLS.flatMap(up =>
    CAPS.flatMap(left => CAPS.map(right => tileIndex.wallCap(left, right, up))),
  ),
  ...FACE_STYLES.flatMap(style =>
    upTo(16).map(n =>
      tileIndex.wallFace(style, n & 1, !!(n & 2), !!(n & 4), !!(n & 8)),
    ),
  ),
  ...upTo(8).map(n => tileIndex.door(!!(n & 1), !!(n & 2), !!(n & 4))),
  ...upTo(4).map(n => tileIndex.stairs(!!(n & 1), !!(n & 2))),
  tileIndex.ropedStairs(),
  tileIndex.lift(),
]

const place = (kind: PropKind, x: number, y: number): Prop => ({
  id: `${kind}-${x}-${y}`,
  kind,
  x,
  y,
  solid: true,
  roomId: 'room',
})

const doorInWall = (x: number, y: number) =>
  x === 0 && y === 0 ? 'door' : 'wall'

describe('game/atlas', () => {
  it('should give each tile picture a frame of its own and leave no gaps', () => {
    const frames = allTileFrames().toSorted((a, b) => a - b)
    expect(frames).toEqual(upTo(SHEETS.tiles.count))
  })

  it('should give each prop picture a frame of its own and leave no gaps', () => {
    const kinds = Object.keys(PROP_SPECS) as PropKind[]
    const frames = kinds.flatMap(kind => {
      const { joins, variants, anim } = PROP_SPECS[kind]
      const ways = { 0: [0], 2: [0, E, W, E | W], 4: upTo(16) }[joins]
      return ways.flatMap(join =>
        upTo(variants).flatMap(variant =>
          upTo(anim).map(
            f => propFrame(kind, { join, variant, anim: f }).frame,
          ),
        ),
      )
    })
    expect(frames).toEqual(upTo(SHEETS.props.count))
  })

  it('should give each person, icon, thing and emote its own frame', () => {
    const people = SPRITES.flatMap(sprite =>
      DIRS.flatMap(dir =>
        ([0, 1, 2] as const).map(frame => charFrame(sprite, dir, frame)),
      ),
    )
    expect(people).toEqual(upTo(SHEETS.characters.count))
    const swimmers = [false, true].flatMap(isGreen =>
      DIRS.flatMap(dir =>
        ([0, 1, 2] as const).map(frame => swimFrame(dir, frame, isGreen)),
      ),
    )
    expect(swimmers).toEqual(upTo(SHEETS.swimmer.count))
    expect(ICONS.map(name => iconFrame(name))).toEqual(upTo(ICONS.length))
    expect(ITEM_IDS.map(id => itemFrame(id))).toEqual(upTo(SHEETS.items.count))
    expect(EMOTES.map(name => emoteFrame(name))).toEqual(upTo(EMOTES.length))
  })

  it('should find a frame for every tile and prop of a real ship', () => {
    const ship = generateShip('atlas')
    const at = shipTiles(ship)
    const missing = upTo(ship.width + 4)
      .flatMap(x =>
        upTo(ship.height + 4).map(y => tileFrame(at, x - 2, y - 2, 7)),
      )
      .filter(frame => !(frame >= 0 && frame < SHEETS.tiles.count))
    const props = ship.props
      .map(prop => shipPropFrame(ship.props, prop).frame)
      .filter(frame => !(frame >= 0 && frame < SHEETS.props.count))
    expect(missing).toEqual([])
    expect(props).toEqual([])
  })

  it('should cut a frame out of its row and column', () => {
    expect(frameRect(SHEETS.tiles, 33)).toEqual({ x: 16, y: 16, w: 16, h: 16 })
  })

  it('should open doors and leave other tiles as they are', () => {
    const closed = tileFrame(doorInWall, 0, 0)
    expect(tileFrame(doorInWall, 0, 0, 0, { open: true })).toBe(closed + 1)
    expect(tileFrame(doorInWall, 5, 5, 0, { open: true })).toBe(
      tileFrame(doorInWall, 5, 5),
    )
  })

  it.each([
    { where: 'above its table', table: [0, 1], variant: 0 },
    { where: 'below its table', table: [0, -1], variant: 1 },
    { where: 'right of its table', table: [-1, 0], variant: 2 },
    { where: 'left of its table', table: [1, 0], variant: 3 },
  ] as const)('should turn a chair $where toward it', ({ table, variant }) => {
    const chair = place('chair', 5, 5)
    const props = [chair, place('table', 5 + table[0], 5 + table[1])]
    expect(shipPropFrame(props, chair).frame).toBe(
      propFrame('chair', { variant }).frame,
    )
  })

  it('should turn a chair in front of a stage toward it', () => {
    const chair = place('chair', 5, 5)
    expect(shipPropFrame([chair, place('stage', 3, 2)], chair).frame).toBe(
      propFrame('chair', { variant: 1 }).frame,
    )
  })

  it('should join counters that stand side by side', () => {
    const left = place('barCounter', 1, 1)
    const right = place('barCounter', 2, 1)
    const lower = place('barCounter', 1, 2)
    const props = [left, right, lower]
    const joined = [0, 1].map(
      variant => propFrame('barCounter', { join: E | S, variant }).frame,
    )
    expect(joined).toContain(shipPropFrame(props, left).frame)
  })
})
