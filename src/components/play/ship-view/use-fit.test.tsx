import '@/test-utils/client/browser-apis'
import { act, render, screen } from '@testing-library/react'
import { useFit } from './use-fit'

const box = (top: number, width: number, height: number) => {
  const sides = { left: 0, top, width, height, bottom: top + height }
  return { ...sides, toJSON: () => sides } as unknown as DOMRect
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
      <header className='play-top' />
      <section className='play-stats' aria-label='Stats' />
      <div ref={stageRef} role='img' aria-label='Stage'>
        {space.below} below, {space.high} high
      </div>
    </div>
  )
}

describe('components/play/ship-view/use-fit', () => {
  beforeAll(() => {
    Object.assign(globalThis, { ResizeObserver: jest.fn(watch) })
    window.innerHeight = 844
  })
  afterEach(() => jest.restoreAllMocks())

  it('should measure again when what is above the stage pushes it down', () => {
    const measure = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(box(140, 390, 260))
    render(<Page />)
    const stage = screen.getByRole('img')
    expect(stage).toHaveTextContent('424 below')

    // Someone falls ill, and a line about it appears. The stage only moves.
    measure.mockReturnValue(box(172, 390, 260))
    act(() => resized.get(screen.getByRole('region', { name: 'Stats' }))?.())
    expect(stage).toHaveTextContent('392 below')
  })

  it.each([
    { lines: 'one line', bar: 46, high: 320 },
    { lines: 'two lines', bar: 98, high: 160 },
  ])('should leave room for the list under a bar of $lines', testCase => {
    window.innerHeight = 560
    jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(box(140, 500, 260))
    jest
      .spyOn(Element.prototype, 'clientHeight', 'get')
      .mockReturnValue(testCase.bar)
    render(<Page />)
    expect(screen.getByRole('img')).toHaveTextContent(`${testCase.high} high`)
  })
})
