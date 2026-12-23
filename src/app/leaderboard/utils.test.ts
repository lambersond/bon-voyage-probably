import { boardsOn, introFor } from './utils'

describe('app/leaderboard/utils', () => {
  it('should offer today, yesterday and all time, in UTC days', () => {
    const boards = boardsOn(Date.UTC(2030, 2, 1, 0, 30))
    expect(boards.map(({ id, href }) => [id, href])).toEqual([
      ['2030-03-01', '/leaderboard'],
      ['2030-02-28', '/leaderboard?date=2030-02-28'],
      ['all', '/leaderboard?board=all'],
    ])
  })

  it('should say which voyages a board counts', () => {
    const today = '2030-03-01'
    expect(introFor(today, today)).toMatch(/^Everyone sails the same ship/)
    expect(introFor('all', today)).toBe(
      "Each player's best voyage, daily or free.",
    )
    expect(introFor('2030-02-28', today)).toBe(
      'The ship of 28 Feb 2030. Voyages count for the day they began.',
    )
  })
})
