import { PRICES, WINDOWS } from './constants'
import type { Player } from '../player'
import type { Spot } from '@/core'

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

/** Where a goal can be started. */
export function goalTargets(p: Player, id: string): Spot[] {
  switch (id) {
    case 'briefing': {
      return p.npc('muster')
    }
    case 'stretch':
    case 'swim': {
      return p.tiles('pool')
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
    case 'bills': {
      const isPrinted = p.state.conditions.includes('bills')
      return isPrinted ? p.zombies() : p.props('barCounter')
    }
    default: {
      return p.tiles('railing')
    }
  }
}
