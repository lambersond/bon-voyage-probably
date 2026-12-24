import { render, screen } from '@testing-library/react'
import { FirstSteps } from './first-steps'
import type { Action } from '@/core'

jest.mock('@/lib/auth-client', () => ({}))

const WALK: Action = { t: 'move', dir: 'up' }
const USE: Action = { t: 'interact' }

const setUp = (actions: Action[] = []) => {
  const { container, rerender } = render(<FirstSteps actions={actions} />)
  return {
    container,
    after: (...more: Action[]) => rerender(<FirstSteps actions={more} />),
  }
}

describe('components/play/game/first-steps', () => {
  beforeEach(() => localStorage.clear())

  it('should say how to walk and use things, until both are done', () => {
    const { container, after } = setUp()
    expect(container).toHaveTextContent('W A S D or arrows to walk')
    expect(container).toHaveTextContent('Hold the pad to walk')
    expect(container).toHaveTextContent('E to talk and use things')
    expect(container).toHaveTextContent('M for the map')
    expect(container).toHaveTextContent('H for how to stay healthy')
    expect(container).toHaveTextContent('Tap ? for how to stay healthy')

    after(WALK)
    expect(screen.queryByText('W A S D')).not.toBeInTheDocument()
    expect(screen.getByText('E')).toBeInTheDocument()

    after(WALK, USE)
    expect(container).toBeEmptyDOMElement()
  })

  it('should not come back on the next voyage', () => {
    setUp([WALK, USE])
    expect(setUp().container).toBeEmptyDOMElement()
  })
})
