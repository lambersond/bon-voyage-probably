/** How far a walk of so many minutes is, to put after "It is". */
export const howFar = (minutes: number) => {
  if (minutes === 0) return 'right here'
  return minutes === 1 ? '1 minute away' : `${minutes} minutes away`
}
