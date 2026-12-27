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
import {
  DARK_H,
  DARK_W,
  LAYER,
  NECK_DEEP,
  SINK,
  VIEW_H,
  VIEW_W,
} from './constants'
import { darkness } from './darkness'
import { depthAt } from './depth'
import { Fog } from './fog'
import { arrowPose, destination, tileAhead } from './guide'
import { daylight, WHITE } from './light'
import { People } from './people'
import { restingPose } from './pose'
import { SCENE_PICTURES, sceneFor } from './scene-picture'
import { ShipLayer } from './ship-layer'
import { paintTextures } from './textures'
import { wading } from './wading'
import {
  deckAt,
  describeTarget,
  errandAt,
  isCodeRed,
  isIll,
  isOpenAir,
  STEP,
  targetOf,
  wishSign,
  type ConditionId,
  type Deck,
  type Dir,
  type GameEvent,
  type GameState,
  type Ship,
} from '@/core'
import type { Ahead, DeckOptions, Point, PropSprite } from './types'

const PROP_ANIM_MS = 520
const SHAKE_MS = 650
const APPEARS_IN_MS = 700
/** How long it takes to get used to the light of another deck. */
const LIGHTENS_IN_MS = 300
/** The longest frame that counts, so walking survives a slow moment. */
const MAX_FRAME_MS = 60
/** How far the picture slides up to keep people in sight while they talk. */
const LIFT = 40
/** How long a floating swimmer stays up, and then down. */
const BOB_MS = 600

/** What shows on the player's face the moment it begins. */
const AILMENTS = new Set<ConditionId>([
  'norovirus',
  'foodPoisoning',
  'urgent',
  'bitten',
])

/** Over whoever wants to ask for something, or for what is in the bag. */
const WISHES = { asks: 'question', waits: 'alert' } as const

const OPPOSITE: Record<Dir, Dir> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
}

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
  #curtain!: Phaser.GameObjects.Rectangle
  #props: PropSprite[] = []
  #people!: People
  #ship: Ship | undefined
  #deck: Deck | undefined
  #seen: GameState | undefined
  #tint = -1
  #propTick = -1
  #talkingTo: string | undefined
  #picked: string | undefined
  #ahead: Ahead | undefined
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
    const { tiles, props, characters, zombies, swimmer, emotes } = SHEETS
    this.load.image(tiles.key, tiles.url)
    for (const { key, url, frameWidth, frameHeight } of [
      props,
      characters,
      zombies,
      swimmer,
      emotes,
    ]) {
      this.load.spritesheet(key, url, { frameWidth, frameHeight })
    }
  }

  create() {
    if (!this.textures.exists(SHEETS.tiles.key)) return
    const { session } = this.#o
    const { ship, player } = session.getState()
    paintTextures(this.textures)
    this.#draw(ship, deckAt(ship, player))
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
    this.#curtain = this.add
      .rectangle(0, 0, VIEW_W, VIEW_H, 0)
      .setOrigin(0)
      .setDepth(LAYER.curtain)
      .setScrollFactor(0)
      .setAlpha(0)
    this.#people = new People(this, ship)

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
    for (const { image, prop } of this.#props) {
      image.setAlpha(this.#fog.clarity(prop.roomId))
    }
    const { ship } = state
    this.#people.update(
      { ship, deck: this.#deck, tint: this.#tint, fog: this.#fog, isCalm },
      delta,
    )
    const player = this.#placePlayer(state, artTime)
    this.#settle(state)
    this.#look(player, delta, isCalm)
    this.#shade(state, player, delta)
    const bob = Math.floor(artTime / 260) % 2
    this.#markTarget(state, bob)
    this.#pointAhead(player, bob)
    this.#chatter(state, player, time)
    this.#bubbles.update(delta, isCalm)
    this.#drawCurtain(delta, isCalm)
    this.#showScene(state, delta, isCalm)
  }

  /** Where things are on screen, for the end-to-end tests. */
  probe() {
    return {
      deck: this.#deck?.number,
      player: { x: this.#player.x, y: this.#player.y },
      camera: { x: this.cameras.main.scrollX, y: this.cameras.main.scrollY },
      moving: this.#o.walker.moving,
      swimming: this.#player.texture.key === SHEETS.swimmer.key,
      green: this.#player.texture.key === SHEETS.zombies.key,
      dark: this.#dark.alpha,
      arrow: this.#arrow.visible,
      scene: this.#scene.alpha > 0 ? this.#scene.texture.key : undefined,
      unknown: this.#fog.size,
      zombies: this.#people.sprites.filter(
        ({ image }) =>
          image.visible &&
          image.alpha > 0 &&
          image.texture.key === SHEETS.zombies.key,
      ).length,
      hidden: [...this.#props, ...this.#people.sprites].filter(
        ({ image }) => image.alpha === 0,
      ).length,
      locks: this.#layer?.locks ?? 0,
      signs: this.#props.filter(
        ({ image }) => image.alpha > 0 && image.texture.key === 'broken',
      ).length,
      marks: this.#bubbles.held,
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

  /** Draws the floors and walls of a deck, and what covers its rooms. */
  #draw(ship: Ship, deck: Deck) {
    const rooms = ship.rooms.filter(room => deckAt(ship, room) === deck)
    this.#deck = deck
    this.#fog = new Fog(this, rooms, this.#o.session.visited)
    this.#layer = new ShipLayer(this, ship, deck)
    return this.#layer
  }

  /** The deck that the player is on takes the place of the last one. */
  #changeDecks({ ship, player }: GameState, layer: ShipLayer) {
    const deck = deckAt(ship, player)
    if (deck === this.#deck) return layer
    layer.destroy()
    this.#fog.destroy()
    this.#ship = undefined
    // Also for whoever does not go there on their own two feet.
    this.#curtain.setAlpha(1)
    return this.#draw(ship, deck)
  }

  #onState(state: GameState, shown: ShipLayer) {
    this.#seen = state
    const layer = this.#changeDecks(state, shown)
    const { ship, player } = state
    const old = this.#ship
    if (ship !== old) {
      this.#ship = ship
      if (ship.props !== old?.props) {
        this.#buildProps(state)
        this.#tint = -1
      }
      if (ship.rooms !== old?.rooms) layer.hangLocks(ship)
      for (const sprite of this.#people.follow(ship)) {
        this.#bubbles.show('star', sprite.image, {
          isHeld: () => sprite.npc.undead === 'leaning',
          aside: sprite.npc.facing === 'up' ? TILE : 0,
        })
      }
    }

    layer.openDoorsFor([player, ...ship.npcs])
    if (this.#talkingTo && !state.dialogue) {
      const spoken = this.#people.byId(this.#talkingTo)
      if (spoken) spoken.facing = spoken.npc.facing
      this.#talkingTo = undefined
    }

    const tint = daylight(state.clock)
    if (tint !== this.#tint) {
      this.#tint = tint
      layer.paintWeather(ship, tint)
      for (const { image, outside } of this.#props) {
        image.setTint(outside ? tint : WHITE)
      }
    }
    const shade = isOpenAir(ship, player.x, player.y) ? tint : WHITE
    for (const image of [this.#player, this.#ripple]) image.setTint(shade)
  }

  #buildProps({ ship }: GameState) {
    for (const { image } of this.#props) image.destroy()
    const props = ship.props.filter(prop => deckAt(ship, prop) === this.#deck)
    this.#props = props.flatMap((prop): PropSprite[] => {
      const { x, y } = prop
      const { frame, dx, dy, flat } = shipPropFrame(props, prop)
      const depth = depthAt((y + 1) * TILE, false)
      const outside = isOpenAir(ship, x, y)
      const thing = {
        prop,
        image: this.#picture(SHEETS.props.key, frame)
          .setPosition(x * TILE + dx, y * TILE + dy)
          .setDepth(flat ? LAYER.flat : depth),
        frame,
        frames: PROP_SPECS[prop.kind].anim,
        outside,
      }
      if (!prop.isBroken) return [thing]
      const image = this.#picture('broken')
        .setPosition(x * TILE + 2, y * TILE + 2)
        .setDepth(depth)
      return [thing, { prop, image, frame: 0, frames: 1, outside }]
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
    const isBitten = state.conditions.includes('bitten')
    if (water.depth === 1) {
      const foam = isLate ? 2 : 1
      const bob = moving ? 0 : Math.floor(time / BOB_MS) % 2
      const frame = swimFrame(facing, moving ? foam : 0, isBitten)
      this.#player
        .setTexture(SHEETS.swimmer.key, frame)
        .setCrop()
        .setPosition(aside + SWIM_OFFSET.dx, y + SWIM_OFFSET.dy - bob)
      return { x, y }
    }
    const phase = (steps % 2) * 2 + Number(isLate)
    const frame = moving ? WALK_CYCLE[phase] : 0
    const rows = Math.round(CHAR_H - (CHAR_H - NECK_DEEP) * water.depth)
    const top = y + CHAR_OFFSET.dy + Math.round(SINK * water.depth)
    const { key } = isBitten ? SHEETS.zombies : SHEETS.characters
    this.#player
      .setTexture(key, charFrame('player', facing, frame))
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
      .setTexture(state.bag.includes('glowStick') ? 'glow' : 'dark')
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
    const target = destination(state, picked)
    this.#ahead = target && tileAhead(state, target)
  }

  /** Turns the arrow along the walk to where the player is led. */
  #pointAhead(player: Point, bob: number) {
    const ahead = this.#ahead
    this.#arrow.setVisible(ahead !== undefined)
    if (!ahead) return
    const pose = arrowPose(player, ahead, ahead.isGoal, bob)
    this.#arrow
      .setTexture(pose.texture)
      .setOrigin(0.5)
      .setAngle(pose.angle)
      .setPosition(pose.x, pose.y)
  }

  /** It gets dark on the stairs, and light again at the other end. */
  #drawCurtain(delta: number, isCalm: boolean) {
    const { climbing, progress } = this.#o.walker
    const { alpha } = this.#curtain
    const next = climbing
      ? 2 * progress - 1
      : approach(alpha, 0, delta / LIGHTENS_IN_MS)
    this.#curtain.setAlpha(isCalm ? 0 : Math.max(0, next))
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
        const spoken = this.#people.byId(event.npcId)
        if (!spoken) return
        const { facing } = this.#o.session.getState().player
        this.#talkingTo = event.npcId
        spoken.facing = OPPOSITE[facing]
        return
      }
      case 'incident': {
        return this.#bubbles.show('alert', this.#player)
      }
      case 'bitten':
      case 'shake': {
        this.#shakeLeft = SHAKE_MS
        return
      }
      case 'condition': {
        if (event.on && AILMENTS.has(event.id)) {
          this.#bubbles.show('sick', this.#player)
        }
      }
    }
  }

  /** Small signs of life from people nearby. */
  #chatter(state: GameState, { x, y }: Point, time: number) {
    const { session } = this.#o
    if (time < this.#nextIdle) return
    this.#nextIdle = time + Phaser.Math.Between(2200, 4200)
    if (state.phase !== 'explore') return
    if (isIll(state)) this.#bubbles.show('sick', this.#player)
    const near = this.#people.sprites.filter(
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
    for (const sprite of near) {
      const signNow = () => wishSign(session.getState(), sprite.npc)
      const sign = signNow()
      // The sign that they are about to bite is more urgent.
      if (!sign || sprite.npc.undead === 'leaning') continue
      this.#bubbles.show(WISHES[sign], sprite.image, {
        isHeld: () => sprite.image.alpha > 0 && signNow() === sign,
      })
    }
    this.#markThings()
  }

  /** A sign over whatever an errand is about, until that is done. */
  #markThings() {
    for (const { prop, image } of this.#props) {
      const isWanted = () =>
        image.active &&
        image.alpha > 0 &&
        errandAt(this.#o.session.getState(), prop) !== undefined
      if (isWanted()) {
        this.#bubbles.show(WISHES.waits, image, { isHeld: isWanted })
      }
    }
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
