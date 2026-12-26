/** What the number of a ship looks like. Seeds of ranked voyages are longer. */
const SHIP = /^[\w-]{1,10}$/

/** The ship that a link names. Nobody gets to practice on one that is ranked. */
export const shipFrom = (name?: string | string[]) =>
  typeof name === 'string' && SHIP.test(name) ? name : undefined
