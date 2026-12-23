import '@/test-utils/client/browser-apis'
import { act, render, screen } from '@testing-library/react'
import { useFit } from './use-fit'

const box = (top: number, height: number) => {
  const sides = { left: 0, top, width: 390, height, bottom: top + height }
  return { ...sides, toJSON: () => sides }
}

/** What the browser calls once something it watches has another size. */
const resized = new Map<Element, () => void>()

const watch = (onResize: () => void) => ({
  observe: (element: Element) => resized.set(element, onResize),
  disconnect: () => resized.clear(),
})

function Page() {
  const { stageRef, space } = useFit()
  return (
    <div>
      <section className='play-stats' aria-label='Stats' />
      <div ref={stageRef} role='img' aria-label='Stage'>
        {space.below}
      </div>
    </div>
  )
}

describe('components/play/ship-view/use-fit', () => {
  beforeAll(() => {
    Object.assign(globalThis, { ResizeObserver: jest.fn(watch) })
    window.innerHeight = 844
  })

  it('should measure again when what is above the stage pushes it down', () => {
    const measure = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(box(140, 260) as unknown as DOMRect)
    render(<Page />)
    const stage = screen.getByRole('img')
    expect(stage).toHaveTextContent('424')

    // Someone falls ill, and a line about it appears. The stage only moves.
    measure.mockReturnValue(box(172, 260) as unknown as DOMRect)
    act(() => resized.get(screen.getByRole('region', { name: 'Stats' }))?.())
    expect(stage).toHaveTextContent('392')
  })
})
