import {
  clearVoyage,
  dropUnsent,
  loadSettings,
  loadUnsent,
  loadVoyage,
  putUnsent,
  saveSettings,
  saveVoyage,
} from './storage'
import { STANDARD_PACE } from '@/core'
import { makeUnsent } from '@/test-utils/client/results'
import { newSession } from '@/test-utils/client/sessions'

const saved = newSession().toSaved()

const blocked = () => {
  throw new Error('blocked')
}

describe('game/voyage/storage', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => jest.restoreAllMocks())

  it('should load the voyage it saved, until that is cleared', () => {
    expect(loadVoyage()).toBeUndefined()
    saveVoyage(saved)
    expect(loadVoyage()).toEqual(saved)
    clearVoyage()
    expect(loadVoyage()).toBeUndefined()
  })

  it.each([
    'not json',
    'null',
    '"text"',
    JSON.stringify({ ...saved, mode: 'other' }),
    JSON.stringify({ ...saved, log: undefined }),
  ])('should ignore a save it did not write: %s', text => {
    localStorage.setItem('bvp:voyage', text)
    expect(loadVoyage()).toBeUndefined()
  })

  it('should keep going when the browser blocks storage', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked)

    saveVoyage(saved)
    expect(loadVoyage()).toMatchObject({ seed: saved.seed })
    clearVoyage()
    expect(loadVoyage()).toBeUndefined()
  })

  it('should replace an unsent voyage with the same id', () => {
    putUnsent(makeUnsent({ id: 'a' }))
    putUnsent(makeUnsent({ id: 'b' }))
    putUnsent(makeUnsent({ id: 'a', ship: 'MV Later' }))

    expect(loadUnsent().map(({ id, ship }) => [id, ship])).toEqual([
      ['b', 'MV Test'],
      ['a', 'MV Later'],
    ])
  })

  it('should keep only the last twenty unsent voyages', () => {
    for (let i = 0; i < 22; i++) putUnsent(makeUnsent({ id: `v${i}` }))
    const ids = loadUnsent().map(({ id }) => id)
    expect(ids).toHaveLength(20)
    expect(ids[0]).toBe('v2')
  })

  it('should drop one unsent voyage and skip damaged ones', () => {
    putUnsent(makeUnsent({ id: 'a' }))
    putUnsent(makeUnsent({ id: 'b' }))
    dropUnsent('a')
    expect(loadUnsent().map(({ id }) => id)).toEqual(['b'])

    localStorage.setItem('bvp:unsent', JSON.stringify([{ id: 'c' }]))
    expect(loadUnsent()).toEqual([])
  })

  it('should remember each setting on its own', () => {
    const untouched = {
      brisk: false,
      pace: STANDARD_PACE,
      taught: false,
      tips: [],
    }
    expect(loadSettings()).toEqual(untouched)
    const changes = [
      { brisk: true },
      { pace: 4 },
      { taught: true },
      { tips: ['water'] },
    ]
    for (const change of changes) saveSettings(change)
    expect(loadSettings()).toEqual(Object.assign({}, ...changes))
  })

  it('should not trust settings it did not write', () => {
    const text = JSON.stringify({ pace: 99, tips: ['water', 7, {}] })
    localStorage.setItem('bvp:settings', text)
    expect(loadSettings()).toMatchObject({
      pace: STANDARD_PACE,
      tips: ['water'],
    })
  })
})
