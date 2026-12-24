import { useLayoutEffect, useRef, useState } from 'react'
import { fitView } from '@/game/deck/fit'
import type { Fit } from '@/game/deck/types'

const BARS = '.play-top, .play-stats'
/** What a small window needs for the stats and the first line of the list. */
const STATS_AND_LIST_PX = 194

/** Measures the stage, and finds the largest crisp size for the view in it. */
export const useFit = () => {
  const stageRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState<Fit>()
  /** Room under the stage, and how high the view could be in this window. */
  const [space, setSpace] = useState({ below: 0, high: 0 })

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const measure = () => {
      const box = stage.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      // In a narrow window its buttons take two lines.
      const top = stage.parentElement?.querySelector('.play-top')
      const height =
        window.innerHeight - (top?.clientHeight ?? 0) - STATS_AND_LIST_PX
      setFit(fitView(box, dpr))
      setSpace({
        below: Math.floor(window.innerHeight - box.bottom - 20),
        high: fitView({ ...box.toJSON(), height }, dpr).height,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    // On a phone these stand above the stage, and push it down as they grow.
    for (const bar of stage.parentElement?.querySelectorAll(BARS) ?? [])
      observer.observe(bar)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  return { stageRef, fit, space }
}
