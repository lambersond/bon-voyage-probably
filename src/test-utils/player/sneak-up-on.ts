import { visit } from './visit'
import { STEP } from '@/core'
import type { Player } from './player'

/** Says hello to somebody, and then stands right behind them. */
export function sneakUpOn(p: Player, id: string) {
  visit(p, p.npc(id))
  const { facing, x, y } = p.npc(id)[0]!
  const [dx, dy] = STEP[facing]
  const isBehind = (atX: number, atY: number) =>
    atX === x - dx && atY === y - dy
  while (!isBehind(p.state.player.x, p.state.player.y)) {
    if (p.state.dialogue) p.answer((_, open) => open.at(-1)!)
    else p.go(p.toward(isBehind)!.dir!)
  }
  p.act({ t: 'face', dir: facing })
}
