export const DAY_START = 480

export const BEDTIME = 1260

export const MIDNIGHT = 1440

/** A time of day in minutes since midnight. */
export const timeAt = (hour: number, minute = 0) => hour * 60 + minute

/** When the sun dries out whoever is on the open deck. */
export const SUN = { from: timeAt(11), to: timeAt(16) } as const

export const isSunny = (clock: number) => clock > SUN.from && clock < SUN.to

/** Minutes since midnight as "3:05 PM". No locale involved. */
export function formatClock(minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24
  const minute = minutes % 60
  const shown = hour % 12 === 0 ? 12 : hour % 12
  return `${shown}:${minute < 10 ? '0' : ''}${minute} ${hour < 12 ? 'AM' : 'PM'}`
}
