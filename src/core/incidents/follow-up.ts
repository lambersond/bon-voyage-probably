import type { Ctx } from '../context'

/** Opens a scene some time from now. */
export const followUp = (c: Ctx, id: string, inMinutes: number) => {
  c.y.followUps = [...c.y.followUps, { id, at: c.s.clock + inMinutes }]
}
