import type { Remedy } from '../types'

/** What it takes and what it gives, as "$4, 2 minutes, +40 water". */
export const gains = ({ cost, minutes, health = 0, water = 0 }: Remedy) =>
  [
    cost ? `$${cost}` : '',
    `${minutes} minutes`,
    health > 0 ? `+${health} health` : '',
    water ? `${water > 0 ? '+' : ''}${water} water` : '',
  ]
    .filter(Boolean)
    .join(', ')
