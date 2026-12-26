import { sceneFor } from './scene-picture'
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
    return sceneFor({ ...createGame('deck'), dialogue })?.key
  })

describe('game/deck/scene-picture', () => {
  it('should show the picture of an incident for as long as it is told', () => {
    expect(pictures('iceberg')).toEqual(['iceberg', 'iceberg', 'iceberg'])
    expect(pictures('zombies')[0]).toBe('satisfaction')
    expect(pictures('billUnderDoor')).toEqual([undefined, undefined, undefined])
    expect(pictures()).toEqual([undefined, undefined, undefined])
  })

  it('should take the brochure down before the man behind it talks', () => {
    expect(pictures('unsinkable')).toEqual(['brochure', 'brochure', undefined])
  })
})
