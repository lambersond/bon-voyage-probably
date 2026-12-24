/** Repeatable random numbers. */
export const rng = (seed: number) => () => {
  seed = (seed + 1_831_565_813) >>> 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
}

export const wrap = (n: number, m: number) => ((n % m) + m) % m
