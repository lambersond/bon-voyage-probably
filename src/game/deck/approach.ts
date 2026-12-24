/** Moves a value toward its goal, by at most `step`. */
export const approach = (value: number, goal: number, step: number) =>
  goal > value ? Math.min(goal, value + step) : Math.max(goal, value - step)
