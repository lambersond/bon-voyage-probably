import Phaser from 'phaser'
import {
  CHAR_H,
  CHAR_OFFSET,
  CHAR_W,
  charFrame,
  PALETTE,
  PROP_SPECS,
  SHEETS,
  shipPropFrame,
  SWIM_OFFSET,
  swimFrame,
  TILE,
  TILE_ANIM_MS,
  WALK_CYCLE,
} from '../atlas'
import { approach } from './approach'
import { Bubbles } from './bubbles'
import { DARK_H, DARK_W, LAYER, VIEW_H, VIEW_W } from './constants'
import { darkness } from './darkness'
import { Fog } from './fog'
import { arrowPose, destination, tileAhead } from './guide'
import { daylight, WHITE } from './light'
import { restingPose } from './pose'
import { SCENE_PICTURES, sceneFor } from './scene-picture'
import { ShipLayer } from './ship-layer'
import { paintTextures } from './textures'
import { wading } from './wading'
import {
  describeTarget,
  isCodeRed,
  isIll,
  isOpenAir,
  STEP,
  targetOf,
  type Dir,
  type GameEvent,
  type GameState,
} from '@/core'
import type { DeckOptions, NpcSprite, Point, PropSprite } from './types'

const PROP_ANIM_MS = 520
const SHAKE_MS = 650
const APPEARS_IN_MS = 700
/** The longest frame that counts, so walking survives a slow moment. */
const MAX_FRAME_MS = 60
/** How far the picture slides up to keep people in sight while they talk. */
const LIFT = 40
/** Rows that show of someone up to the neck in water, and how low they sink. */
const NECK_DEEP = 13
const SINK = 4
/** How long a floating swimmer stays up, and then down. */
const BOB_MS = 600

const OPPOSITE: Record<Dir, Dir> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
}

/** Characters stand in front of a prop on the same tile. */
const depthAt = (footY: number, isPerson: boolean) =>
  LAYER.sorted + footY * 2 + (isPerson ? 1 : 0)

export class DeckScene extends Phaser.Scene {
  #o: DeckOptions
  #layer: ShipLayer | undefined
  #fog!: Fog
  #bubbles!: Bubbles
  #player!: Phaser.GameObjects.Image
  #ripple!: Phaser.GameObjects.Image
  #dark!: Phaser.GameObjects.Image
  #marker!: Phaser.GameObjects.Image
  #arrow!: Phaser.GameObjects.Image
  #scene!: Phaser.GameObjects.Image
  #props: PropSprite[] = []
  #npcs: NpcSprite[] = []
  #ship: GameState['ship'] | undefined
  #seen: GameState | undefined
  #tint = -1
  #propTick = -1
  #talkingTo: string | undefined
  #picked: string | undefined
  #target: Point | undefined
  #ahead: Point | undefined
  #shakeLeft = 0
  #lift = 0
  #nextIdle = 2500
  #stop: () => void = () => {}

  constructor(options: DeckOptions) {
    super('deck')
    this.#o = options
  }

  preload() {
    this.load.once(Phaser.Loader.Events.FILE_LOAD_ERROR, this.#o.onError)
    const { tiles, props, characters, swimmer, emotes } = SHEETS
    this.load.image(tiles.key, tiles.url)
    for (const { key, url, frameWidth, frameHeight } of [
      props,
      characters,
      swimmer,
      emotes,
    ]) {
      this.load.spritesheet(key, url, { frameWidth, frameHeight })
    }
  }

  create() {
    if (!this.textures.exists(SHEETS.tiles.key)) return
    const { session } = this.#o
    const { ship } = session.getState()
    paintTextures(this.textures)
    this.#layer = new ShipLayer(this, ship)
    this.#fog = new Fog(this, ship, session.visited)
    this.#bubbles = new Bubbles(this)

    this.#player = this.#picture(SHEETS.characters.key)
    this.#ripple = this.#picture('ripple').setVisible(false)
    this.#dark = this.#picture('dark').setDepth(LAYER.dark).setAlpha(0)
    this.#marker = this.#picture('marker')
      .setDepth(LAYER.mark)
      .setVisible(false)
    this.#arrow = this.#picture('straight')
      .setDepth(LAYER.mark)
      .setVisible(false)
    this.#scene = this.#picture('iceberg')
      .setDepth(LAYER.scene)
      .setScrollFactor(0)
      .setAlpha(0)
    this.#npcs = ship.npcs.map(npc => ({
      npc,
      roomId: npc.roomId,
      image: this.#picture(
        SHEETS.characters.key,
        charFrame(npc.sprite, npc.facing),
      )
        .setPosition(
          npc.x * TILE + CHAR_OFFSET.dx,
          npc.y * TILE + CHAR_OFFSET.dy,
        )
        .setDepth(depthAt((npc.y + 1) * TILE, true)),
      outside: isOpenAir(ship, npc.x, npc.y),
    }))

    this.#stop = session.onEvent(event => this.#onEvent(event))
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.#stop())
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.#stop())
    this.update(0, 0)
    this.#o.onReady()
    this.#loadScenes()
  }

  update(time: number, delta: number) {
    if (!this.#layer) return
    const { session, walker } = this.#o
    walker.update(Math.min(delta, MAX_FRAME_MS))
    const state = session.getState()
    const isCalm = this.#o.reducedMotion()
    const artTime = isCalm ? 0 : time
    this.#findWay(state)
    if (state !== this.#seen) this.#onState(state, this.#layer)

    this.#layer.animate(
      Math.floor(artTime / TILE_ANIM_MS),
      this.cameras.main.worldView,
    )
    this.#animateProps(artTime)
    this.#fog.update(session.visited, delta, isCalm)
    for (const { image, roomId } of [...this.#props, ...this.#npcs]) {
      image.setAlpha(this.#fog.clarity(roomId))
    }
    const player = this.#placePlayer(state, artTime)
    this.#settle(state)
    this.#look(player, delta, isCalm)
    this.#shade(state, player, delta)
    const bob = Math.floor(artTime / 260) % 2
    this.#markTarget(state, bob)
    this.#pointAhead(player, bob)
    this.#chatter(state, player, time)
    this.#bubbles.update(delta, isCalm)
    this.#showScene(state, delta, isCalm)
  }

  /** Where things are on screen, for the end-to-end tests. */
  probe() {
    return {
      player: { x: this.#player.x, y: this.#player.y },
      camera: { x: this.cameras.main.scrollX, y: this.cameras.main.scrollY },
      moving: this.#o.walker.moving,
      swimming: this.#player.texture.key === SHEETS.swimmer.key,
      dark: this.#dark.alpha,
      arrow: this.#arrow.visible,
      scene: this.#scene.alpha > 0 ? this.#scene.texture.key : undefined,
      unknown: this.#fog.size,
      hidden: [...this.#props, ...this.#npcs].filter(
        ({ image }) => image.alpha === 0,
      ).length,
      locks: this.#layer?.locks ?? 0,
      tint: this.#tint,
      fps: Math.round(this.game.loop.actualFps),
      webgl: this.renderer.type === Phaser.WEBGL,
    }
  }

  /** A voyage does not wait for these pictures, nor end without them. */
  #loadScenes() {
    this.load.off(Phaser.Loader.Events.FILE_LOAD_ERROR, this.#o.onError)
    for (const { key, url } of SCENE_PICTURES) this.load.image(key, url)
    this.load.start()
  }

  #picture(key: string, frame?: number) {
    return this.add.image(0, 0, key, frame).setOrigin(0)
  }

  #onState(state: GameState, layer: ShipLayer) {
    this.#seen = state
    const { ship, player } = state
    if (ship !== this.#ship) {
      this.#ship = ship
      this.#buildProps(state)
      layer.hangLocks(ship)
      this.#tint = -1
    }

    layer.openDoorAt(player)
    if (this.#talkingTo && !state.dialogue) {
      const spoken = this.#npcs.find(n => n.npc.id === this.#talkingTo)
      spoken?.image.setFrame(charFrame(spoken.npc.sprite, spoken.npc.facing))
      this.#talkingTo = undefined
    }

    const tint = daylight(state.clock)
    if (tint !== this.#tint) {
      this.#tint = tint
      layer.paintWeather(ship, tint)
      for (const { image, outside } of [...this.#props, ...this.#npcs]) {
        image.setTint(outside ? tint : WHITE)
      }
    }
    const shade = isOpenAir(ship, player.x, player.y) ? tint : WHITE
    for (const image of [this.#player, this.#ripple]) image.setTint(shade)
  }

  #buildProps({ ship }: GameState) {
    for (const { image } of this.#props) image.destroy()
    this.#props = ship.props.map(prop => {
      const { frame, dx, dy, flat } = shipPropFrame(ship.props, prop)
      return {
        roomId: prop.roomId,
        image: this.#picture(SHEETS.props.key, frame)
          .setPosition(prop.x * TILE + dx, prop.y * TILE + dy)
          .setDepth(flat ? LAYER.flat : depthAt((prop.y + 1) * TILE, false)),
        frame,
        frames: PROP_SPECS[prop.kind].anim,
        outside: isOpenAir(ship, prop.x, prop.y),
      }
    })
  }

  #animateProps(time: number) {
    const tick = Math.floor(time / PROP_ANIM_MS)
    if (tick === this.#propTick) return
    this.#propTick = tick
    for (const { image, frame, frames } of this.#props) {
      if (frames > 1) image.setFrame(frame + (tick % frames))
    }
  }

  /** Returns the corner of the player's tile, part way through a step. */
  #placePlayer(state: GameState, time: number): Point {
    const { player } = state
    const { facing, progress, steps, moving } = this.#o.walker
    const [dx, dy] = STEP[facing]
    const shift = Math.floor(progress * TILE + 0.001)
    const x = player.x * TILE + dx * shift
    const y = player.y * TILE + dy * shift
    const isLate = progress >= 0.5

    const depth = depthAt(y + TILE, true)
    const water = wading(state, facing, shift / TILE)
    const aside = x + Math.round(water.aside)
    this.#ripple.setVisible(water.depth > 0 && water.depth < 1)
    this.#player.setDepth(depth)
    if (water.depth === 1) {
      const stroke = isLate ? 2 : 1
      const bob = moving ? 0 : Math.floor(time / BOB_MS) % 2
      this.#player
        .setTexture(SHEETS.swimmer.key, swimFrame(facing, moving ? stroke : 0))
        .setCrop()
        .setPosition(aside + SWIM_OFFSET.dx, y + SWIM_OFFSET.dy - bob)
      return { x, y }
    }
    const phase = (steps % 2) * 2 + Number(isLate)
    const frame = moving ? WALK_CYCLE[phase] : 0
    const rows = Math.round(CHAR_H - (CHAR_H - NECK_DEEP) * water.depth)
    const top = y + CHAR_OFFSET.dy + Math.round(SINK * water.depth)
    this.#player
      .setTexture(SHEETS.characters.key, charFrame('player', facing, frame))
      .setCrop(0, 0, CHAR_W, rows)
      .setPosition(aside + CHAR_OFFSET.dx, top)
    this.#ripple.setPosition(aside, top + rows - 1).setDepth(depth)
    return { x, y }
  }

  /** Puts a player who rests on the thing they rest on. */
  #settle(state: GameState) {
    const { pastime } = state
    if (!pastime || this.#o.walker.moving) return
    const pose = restingPose(state, pastime)
    if (!pose) return
    const { x, y, facing, rows, footY } = pose
    this.#player
      .setFrame(charFrame('player', facing))
      .setCrop(0, 0, CHAR_W, rows)
      .setPosition(x, y)
      .setDepth(depthAt(footY, true))
  }

  #look({ x, y }: Point, delta: number, isCalm: boolean) {
    let nudgeX = 0
    let nudgeY = 0
    if (this.#shakeLeft > 0) {
      this.#shakeLeft -= delta
      if (!isCalm) {
        const reach = Math.ceil((this.#shakeLeft / SHAKE_MS) * 5)
        nudgeX = Phaser.Math.Between(-reach, reach)
        nudgeY = Phaser.Math.Between(-reach, reach)
      }
    }
    this.#lift = approach(
      this.#lift,
      this.#o.covered() ? LIFT : 0,
      isCalm ? LIFT : delta / 5,
    )
    this.cameras.main.setScroll(
      x + TILE / 2 - VIEW_W / 2 + nudgeX,
      y + TILE / 2 - VIEW_H / 2 + nudgeY + Math.round(this.#lift),
    )
  }

  #shade(state: GameState, { x, y }: Point, delta: number) {
    const isOutside = isOpenAir(state.ship, state.player.x, state.player.y)
    const goal = darkness(state, isOutside)
    this.#dark
      .setTexture(state.conditions.includes('glow') ? 'glow' : 'dark')
      .setAlpha(approach(this.#dark.alpha, goal, delta / 450))
      .setPosition(x + TILE / 2 - DARK_W / 2, y + TILE / 2 - DARK_H / 2 - 4)
  }

  /** Hangs the marker over whatever the player can use right now. */
  #markTarget(state: GameState, bob: number) {
    const isFree = !this.#o.walker.moving && !state.pastime?.stop
    const canUse = isFree && describeTarget(state)
    const target = canUse ? targetOf(state) : undefined
    this.#marker.setVisible(target !== undefined)
    if (!target) return
    const [dx, dy] = STEP[state.player.facing]
    const thing = target.npc ?? target.prop
    const { x, y } = thing ?? {
      x: state.player.x + dx,
      y: state.player.y + dy,
    }
    const height = thing ? 17 : 5
    this.#marker.setPosition(x * TILE + 4, y * TILE - height - bob)
  }

  /** Looks up the way after every action, and whenever a goal is picked. */
  #findWay(state: GameState) {
    const picked = this.#o.picked()
    if (state === this.#seen && picked === this.#picked) return
    this.#picked = picked
    this.#target = destination(state, picked)
    this.#ahead = this.#target && tileAhead(state, this.#target)
  }

  /** Turns the arrow along the walk to where the player is led. */
  #pointAhead(player: Point, bob: number) {
    const ahead = this.#ahead
    this.#arrow.setVisible(ahead !== undefined)
    if (!ahead) return
    const { x, y } = this.#target!
    const isGoal = ahead.x === x && ahead.y === y
    const pose = arrowPose(player, ahead, isGoal, bob)
    this.#arrow
      .setTexture(pose.texture)
      .setOrigin(0.5)
      .setAngle(pose.angle)
      .setPosition(pose.x, pose.y)
  }

  /** Covers the ship with the picture of what is being told. */
  #showScene(state: GameState, delta: number, isCalm: boolean) {
    const scene = sceneFor(state)
    if (!scene || !this.textures.exists(scene.key)) {
      this.#scene.setAlpha(0)
      return
    }
    this.#scene
      .setTexture(scene.key)
      .setPosition(scene.x, scene.y)
      .setTint(scene.isDaylit ? daylight(state.clock) : WHITE)
      .setAlpha(
        approach(this.#scene.alpha, 1, isCalm ? 1 : delta / APPEARS_IN_MS),
      )
  }

  #onEvent(event: GameEvent) {
    switch (event.t) {
      case 'spoke': {
        const spoken = this.#npcs.find(n => n.npc.id === event.npcId)
        if (!spoken) return
        const { facing } = this.#o.session.getState().player
        this.#talkingTo = event.npcId
        spoken.image.setFrame(charFrame(spoken.npc.sprite, OPPOSITE[facing]))
        return
      }
      case 'incident': {
        return this.#bubbles.show('alert', this.#player)
      }
      case 'shake': {
        this.#shakeLeft = SHAKE_MS
        return
      }
      case 'condition': {
        if (event.on && event.id !== 'dark' && event.id !== 'glow') {
          this.#bubbles.show('sick', this.#player)
        }
      }
    }
  }

  /** Small signs of life from people nearby. */
  #chatter(state: GameState, { x, y }: Point, time: number) {
    if (time < this.#nextIdle) return
    this.#nextIdle = time + Phaser.Math.Between(2200, 4200)
    if (state.phase !== 'explore') return
    if (isIll(state)) this.#bubbles.show('sick', this.#player)
    const near = this.#npcs.filter(
      ({ image }) =>
        image.alpha > 0 &&
        Math.abs(image.x - x) < VIEW_W / 2 &&
        Math.abs(image.y - y) < VIEW_H / 2,
    )
    const band = near.find(n => n.npc.sprite === 'musician')
    if (band) this.#bubbles.show('music', band.image)
    const mate = near.find(n => n.npc.sprite === 'cabinMate')
    if (mate && isCodeRed(state.outbreak))
      this.#bubbles.show('sick', mate.image)
  }
}

/** Starts Phaser inside `parent`. Returns a function that removes it. */
export function mountDeck(parent: HTMLElement, options: DeckOptions) {
  const scene = new DeckScene(options)
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: VIEW_W,
    height: VIEW_H,
    pixelArt: true,
    backgroundColor: PALETTE.B,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scale: { mode: Phaser.Scale.NONE, expandParent: false },
    scene,
  })
  return { scene, destroy: () => game.destroy(true) }
}
