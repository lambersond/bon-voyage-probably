import { flag, removeProps, setFlag, type Ctx } from '../context'

/** Mop up what the crew has had time to reach. */
export function cleanUp(c: Ctx) {
  const due = flag(c, 'mopAt')
  if (!due || c.s.clock < due) return
  setFlag(c, 'mopAt', 0)
  removeProps(c, p => p.kind === 'puddle')
}
