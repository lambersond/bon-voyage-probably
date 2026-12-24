import { formatDate } from '@/utils/format'
import { utcDate } from '@/utils/utc-date'

const DAY_MS = 24 * 60 * 60 * 1000

/** The boards with a button. Others can be reached by their date. */
export function boardsOn(now: number) {
  const yesterday = utcDate(new Date(now - DAY_MS))
  return [
    { id: utcDate(new Date(now)), href: '/leaderboard', label: "Today's ship" },
    {
      id: yesterday,
      href: `/leaderboard?date=${yesterday}`,
      label: 'Yesterday',
    },
    { id: 'all', href: '/leaderboard?board=all', label: 'All time' },
  ]
}

export function introFor(shown: string, today: string) {
  if (shown === 'all') return "Each player's best voyage, daily or free."
  if (shown === today) {
    return "Everyone sails the same ship today. A new one leaves at midnight UTC. Each player's best voyage counts."
  }
  return `The ship of ${formatDate(new Date(shown))}. Voyages count for the day they began.`
}

/** For players without a public name. The link leads to the account page. */
export const unlistedHint = (hasAccount: boolean) =>
  hasAccount
    ? {
        why: 'You have no public name yet.',
        link: 'Choose one',
        promise: 'and your best voyages appear here.',
      }
    : {
        why: 'Guests are not listed.',
        link: 'Make an account',
        promise: 'and your voyages so far come with you.',
      }
