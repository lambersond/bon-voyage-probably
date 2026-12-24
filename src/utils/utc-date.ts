/** The UTC date as YYYY-MM-DD. */
export const utcDate = (now = new Date()) => now.toISOString().slice(0, 10)

/** Four digits and no year 0: JavaScript knows dates that Postgres refuses. */
export const isUtcDate = (value: string) => {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = Date.parse(`${value}T00:00:00Z`)
  return !Number.isNaN(time) && utcDate(new Date(time)) === value
}
