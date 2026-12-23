/** How far something is, to put after "It is". */
export const howFar = (steps: number) => {
  if (steps === 0) return 'right here'
  return steps === 1 ? '1 step away' : `${steps} steps away`
}
