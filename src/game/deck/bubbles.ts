import { emoteFrame, SHEETS, type EmoteName } from '../atlas'
import { LAYER } from './constants'
import type { Bubble, Hold } from './types'
import type Phaser from 'phaser'

const SHOWN_MS = 1100

/** A bubble dips and rises once when it appears. */
const hop = (age: number) => {
  if (age < 90) return -2
  return age < 180 ? 2 : 0
}

/** Small pictures above people's heads. Each person has at most one. */
export class Bubbles {
  #scene: Phaser.Scene
  #bubbles: Bubble[] = []

  constructor(scene: Phaser.Scene) {
    this.#scene = scene
  }

  /**
   * For a moment, or for longer while `isHeld` says so. It can hang to the
   * side, so that it does not cover whoever stands behind.
   */
  show(
    name: EmoteName,
    over: Phaser.GameObjects.Image,
    { isHeld = () => false, aside = 0 }: Partial<Hold> = {},
  ) {
    this.#keep(bubble => bubble.over !== over)
    const image = this.#scene.add
      .image(0, 0, SHEETS.emotes.key, emoteFrame(name))
      .setOrigin(0)
      .setDepth(LAYER.mark)
    this.#bubbles.push({ image, over, left: SHOWN_MS, isHeld, aside })
  }

  /** How many stay for as long as there is a reason to. */
  get held() {
    return this.#bubbles.filter(bubble => bubble.isHeld()).length
  }

  update(delta: number, calm: boolean) {
    for (const bubble of this.#bubbles) {
      if (bubble.left > delta || !bubble.isHeld()) bubble.left -= delta
    }
    this.#keep(bubble => bubble.left > 0)
    for (const { image, over, left, aside } of this.#bubbles) {
      const lift = calm ? 0 : hop(SHOWN_MS - left)
      const middle = over.x + (over.width - image.width) / 2
      image.setPosition(middle + aside, over.y - 14 - lift)
    }
  }

  #keep(wanted: (bubble: Bubble) => boolean) {
    for (const bubble of this.#bubbles) {
      if (!wanted(bubble)) bubble.image.destroy()
    }
    this.#bubbles = this.#bubbles.filter(bubble => wanted(bubble))
  }
}
