import { act, renderHook } from '@testing-library/react'
import { useWakeLock } from './use-wake-lock'

/** A browser that can keep the screen on, and counts for how many it does. */
const setUp = () => {
  const locks: { release: jest.Mock }[] = []
  const request = jest.fn(() => {
    const lock = { release: jest.fn(() => Promise.resolve()) }
    locks.push(lock)
    return Promise.resolve(lock)
  })
  Object.assign(navigator, { wakeLock: { request } })
  return { locks, request }
}

const render = (isNeeded: boolean) =>
  renderHook(({ isNeeded: now }) => useWakeLock(now), {
    initialProps: { isNeeded },
  })

const comeBack = () =>
  act(async () => {
    document.dispatchEvent(new Event('visibilitychange'))
  })

describe('components/play/game/use-wake-lock', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    Reflect.deleteProperty(navigator, 'wakeLock')
  })

  it('should keep the screen on for as long as it is needed', async () => {
    const { locks, request } = setUp()
    const { rerender } = render(false)
    expect(request).not.toHaveBeenCalled()
    await act(async () => rerender({ isNeeded: true }))
    expect(request).toHaveBeenCalledWith('screen')
    await act(async () => rerender({ isNeeded: false }))
    expect(locks[0]!.release).toHaveBeenCalledTimes(1)
  })

  it('should ask again when the page is back in sight', async () => {
    const { request } = setUp()
    const { unmount } = render(true)
    const look = jest.spyOn(document, 'visibilityState', 'get')
    look.mockReturnValue('hidden')
    await comeBack()
    expect(request).toHaveBeenCalledTimes(1)
    look.mockReturnValue('visible')
    await comeBack()
    expect(request).toHaveBeenCalledTimes(2)
    unmount()
    await comeBack()
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('should let go of what comes too late', async () => {
    const { locks } = setUp()
    const { unmount } = render(true)
    unmount()
    await act(async () => {})
    expect(locks[0]!.release).toHaveBeenCalledTimes(1)
  })

  it('should live with a browser that refuses, or never heard of it', async () => {
    expect(() => render(true).unmount()).not.toThrow()
    const { request } = setUp()
    request.mockRejectedValue(new Error('low battery'))
    render(true)
    await act(async () => {})
    expect(request).toHaveBeenCalledTimes(1)
  })
})
