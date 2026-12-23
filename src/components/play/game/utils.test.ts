import { lightAt, sceneFor } from './utils'
import { createGame, type IncidentId } from '@/core'

/** The picture on each page of a talk with three pages. */
const pictures = (incident?: IncidentId) =>
  [0, 1, 2].map(page => {
    const dialogue = {
      pages: ['One.', 'Two.', 'Three.'],
      page,
      choices: [],
      incident,
    }
    return sceneFor({ ...createGame('deck'), dialogue })?.alt
  })

describe('components/play/game/utils', () => {
  it('should show the picture of an incident for as long as it is told', () => {
    const iceberg = 'An iceberg beside the ship.'
    expect(pictures('iceberg')).toEqual([iceberg, iceberg, iceberg])
    expect(pictures('billUnderDoor')).toEqual([undefined, undefined, undefined])
    expect(pictures()).toEqual([undefined, undefined, undefined])
  })

  it('should take the brochure down before the man behind it talks', () => {
    const brochure = 'A framed brochure: The unsinkable ship, with a star.'
    expect(pictures('unsinkable')).toEqual([brochure, brochure, undefined])
  })

  it('should give the color of the hour as CSS', () => {
    expect(lightAt(12 * 60)).toBe('#ffffff')
    expect(lightAt(21 * 60)).toMatch(/^#[4-7][\da-f]{5}$/)
  })
})
