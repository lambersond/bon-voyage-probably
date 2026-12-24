/** Stand-ins for browser features that jsdom does not have. */

const media = (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
})

class QuietResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.assign(globalThis, {
  matchMedia: media,
  ResizeObserver: QuietResizeObserver,
})

/** jsdom has no layout. This one can be turned into JSON, as in browsers. */
Element.prototype.getBoundingClientRect = () => {
  const box = {
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: 960,
    bottom: 640,
    width: 960,
    height: 640,
  }
  return { ...box, toJSON: () => box }
}
Element.prototype.scrollIntoView = () => {}
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true
}
HTMLDialogElement.prototype.close = function close() {
  this.open = false
}
// A browser gives null here. Our code treats both as "cannot draw".
Object.assign(HTMLCanvasElement.prototype, { getContext: () => {} })
HTMLElement.prototype.setPointerCapture = () => {}
