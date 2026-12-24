import { PRICES, WINDOWS } from './constants'
import type { Player, Spot } from '../player'

/** Soonest deadline that can still be met, preferring what is open now. */
export function nextGoal(p: Player): string | undefined {
  const { goals, clock, stats } = p.state
  const soon = goals
    .filter(g => g.status === 'open')
    .map(g => ({ g, from: WINDOWS[g.id]![0], by: WINDOWS[g.id]![1] }))
    .filter(q => q.by > clock + 5 && q.from - clock < 45)
    .filter(q => stats.money >= (PRICES[q.g.id] ?? -Infinity))
    .toSorted((a, b) => a.by - b.by || b.g.points - a.g.points)
  return soon[0]?.g.id
}

function tiles(p: Player, kind: string): Spot[] {
  const { ship } = p.state
  return ship.tiles.flatMap((t, i) =>
    t === kind ? [{ x: i % ship.width, y: Math.floor(i / ship.width) }] : [],
  )
}

/** Railing that has nothing hanging on it. */
function clearRailing(p: Player): Spot[] {
  const taken = p.state.ship.props
  return tiles(p, 'railing').filter(
    t => !taken.some(q => q.x === t.x && q.y === t.y),
  )
}

/** Where a goal can be started. */
export function goalTargets(p: Player, id: string): Spot[] {
  switch (id) {
    case 'briefing': {
      return p.npc('muster')
    }
    case 'stretch':
    case 'swim': {
      return tiles(p, 'pool')
    }
    case 'show':
    case 'karaoke': {
      return p.props('stage')
    }
    case 'trivia':
    case 'cocktail': {
      return p.props('barCounter')
    }
    case 'dinner':
    case 'lunch': {
      return p.props('buffetCounter')
    }
    case 'sunbathe': {
      return p.props('deckChair')
    }
    case 'checkup': {
      return p.npc('doctor')
    }
    case 'captain': {
      return p.npc('captain')
    }
    default: {
      return clearRailing(p)
    }
  }
}
