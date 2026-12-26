import { Bubbles } from './bubbles'
import type Phaser from 'phaser'

/** The few things that a real picture does for a bubble. */
const makeImage = (x: number, y: number) => {
  const image = {
    x,
    y,
    width: 16,
    active: true,
    setOrigin: () => image,
    setDepth: () => image,
    setPosition: (toX: number, toY: number) => {
      image.x = toX
      image.y = toY
      return image
    },
    destroy: () => {
      image.active = false
    },
  }
  return image
}

const setUp = () => {
  const drawn: ReturnType<typeof makeImage>[] = []
  const image = () => {
    drawn.push(makeImage(0, 0))
    return drawn.at(-1)!
  }
  const bubbles = new Bubbles({ add: { image } } as unknown as Phaser.Scene)
  const person = makeImage(40, 80) as unknown as Phaser.GameObjects.Image
  const isShown = () => drawn.at(-1)!.active
  return { bubbles, person, drawn, isShown }
}

describe('game/deck/bubbles', () => {
  it('should hang over a head for a moment', () => {
    const { bubbles, person, drawn, isShown } = setUp()
    bubbles.show('alert', person)
    bubbles.update(1000, true)
    expect(isShown()).toBe(true)
    expect(drawn[0]).toMatchObject({ x: 40, y: 66 })
    bubbles.update(1000, true)
    expect(isShown()).toBe(false)
  })

  it('should stay for as long as it is held', () => {
    const { bubbles, person, isShown } = setUp()
    let isHeld = true
    bubbles.show('star', person, { isHeld: () => isHeld })
    for (let n = 0; n < 10; n++) bubbles.update(1000, true)
    expect(isShown()).toBe(true)
    isHeld = false
    bubbles.update(1000, true)
    expect(isShown()).toBe(false)
  })

  it('should stand aside for whoever is behind', () => {
    const { bubbles, person, drawn } = setUp()
    bubbles.show('star', person, { aside: 16 })
    bubbles.update(1, true)
    expect(drawn[0]).toMatchObject({ x: 56, y: 66 })
  })

  it('should make room for the next one over the same head', () => {
    const { bubbles, person, drawn } = setUp()
    bubbles.show('star', person, { isHeld: () => true, aside: 16 })
    bubbles.show('sick', person)
    bubbles.update(1, true)
    expect(drawn.map(({ active }) => active)).toEqual([false, true])
  })
})
