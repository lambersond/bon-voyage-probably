/** @jest-environment node */
import { createGame, isOpenAir, roomAt, step, type GameState } from '@/core'
import { playDay, playRandom, SENSIBLE } from '@/test-utils/bot'
import { Player } from '@/test-utils/player'

const DAYS = 100

/** Every moment of many days, with someone sensible and someone who is not. */
function* moments() {
  for (let i = 0; i < DAYS * 2; i++) {
    const p = new Player(createGame(`fair-${i}`))
    const states: GameState[] = []
    p.onStep = (_, __, after) => states.push(after)
    if (i < DAYS) playDay(p, SENSIBLE, i + 1)
    else playRandom(p, i + 1)
    yield* states
  }
}

const isOut = ({ ship, player }: GameState) =>
  isOpenAir(ship, player.x, player.y)

const isAsking = ({ dialogue }: GameState) =>
  dialogue !== undefined &&
  dialogue.page === dialogue.pages.length - 1 &&
  dialogue.choices.length > 0

const choose = (s: GameState, i: number) => step(s, { t: 'choose', i }).state

const isDead = ({ result }: GameState) =>
  result !== undefined && result.outcome !== 'survived'

/** Whether someone is close by, with no wall in between. */
const isNear = (s: GameState, name: string) =>
  s.ship.npcs.some(npc => {
    if (npc.name !== name) return false
    const { x, y } = s.player
    return (
      Math.abs(npc.x - x) + Math.abs(npc.y - y) <= 5 &&
      (isOpenAir(s.ship, npc.x, npc.y)
        ? isOut(s)
        : roomAt(s.ship, npc.x, npc.y)?.id === roomAt(s.ship, x, y)?.id)
    )
  })

describe('fair play', () => {
  const all = [...moments()]

  it('never puts a deadly answer first', () => {
    const seen = new Set<string>()
    const deadly = new Set<string>()
    for (const s of all.filter(state => isAsking(state))) {
      const { choices } = s.dialogue!
      for (const { label } of choices) seen.add(label)
      if (choices.filter(choice => !choice.disabled).length === 1) continue
      const i = choices.findIndex(choice => !choice.disabled)

      // The time an answer takes can kill the weak. The answer itself must not.
      const weak = choose({ ...s, stats: { ...s.stats, health: 1 } }, i)
      const isWell = s.stats.health >= 60 && s.stats.hydration >= 30
      if (
        (isDead(weak) && weak.clock === s.clock) ||
        (isWell && isDead(choose(s, i)))
      ) {
        deadly.add(choices[i]!.label)
      }
    }
    expect([...deadly]).toEqual([])
    expect(seen).toContain('Follow them to the laundry')
    expect(seen).toContain('Stage dive')
  })

  it('says whether you are safe from the wave', () => {
    const waves = all.filter(s => s.urgent?.label.startsWith('Big wave'))
    const wrong = waves.filter(({ urgent, ...s }) =>
      isOut(s)
        ? !urgent!.target || !urgent!.label.endsWith('get indoors')
        : urgent!.target || !urgent!.label.endsWith('stay indoors'),
    )
    expect(waves.some(s => isOut(s))).toBe(true)
    expect(waves.some(s => !isOut(s))).toBe(true)
    expect(wrong.map(({ clock, urgent }) => [clock, urgent])).toEqual([])
  })

  it('only lets people start a conversation when they are near', () => {
    const started = all.filter(
      ({ dialogue }) =>
        dialogue?.page === 0 &&
        (dialogue.incident === 'unsinkable' ||
          dialogue.incident === 'deckChairWar'),
    )
    const far = started.filter(
      s => !s.ship.npcs.some(({ name }) => isNear(s, name)),
    )
    expect(started.length).toBeGreaterThan(20)
    expect(far.map(s => s.dialogue!.pages)).toEqual([])
  })

  it('lights a glow stick for as long as it is dark', () => {
    const lit = all.filter(s => s.conditions.includes('glow'))
    expect(lit.length).toBeGreaterThan(20)
    expect(lit.every(s => s.conditions.includes('dark'))).toBe(true)
  })

  it('does not let anyone sleep through a countdown', () => {
    const late = all.filter(
      s => s.urgent && s.clock >= 21 * 60 && s.phase === 'explore',
    )
    let met = 0
    for (const s of late) {
      const p = new Player(s)
      const beds = p.props('bed', 'playerCabin')
      while (p.state.urgent && p.state.phase === 'explore') p.approach(beds)
      const { dialogue, urgent } = p.state
      const bed = dialogue?.choices.find(c => c.label.startsWith('Go to bed'))
      if (!urgent || !bed) continue
      expect(bed.disabled).toBe(true)
      met++
    }
    expect(met).toBeGreaterThan(0)
  })
})
