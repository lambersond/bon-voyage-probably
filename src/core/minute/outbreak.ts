import { isCodeRed } from '../code-red'
import { chance, toast, type Ctx } from '../context'

export function spread(c: Ctx) {
  const before = c.s.outbreak
  if (before >= 2 && chance(c, 45)) setOutbreak(c, before + 1)
  if (before >= 8 && chance(c, 45)) setOutbreak(c, c.s.outbreak + 1)
}

export function setOutbreak(c: Ctx, value: number) {
  const before = c.s.outbreak
  c.s.outbreak = Math.max(0, Math.min(100, value))
  if (!isCodeRed(before) && isCodeRed(c.s.outbreak)) {
    toast(
      c,
      'CODE RED: stomach bug aboard. Soap works. Hand sanitizer does not.',
    )
  }
}
