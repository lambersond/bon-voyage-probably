import { fireEvent, render, screen } from '@testing-library/react'
import '@/test-utils/client/browser-apis'
import { Modal } from './modal'

/** Opens a sheet whose text is this high, in a window of 400 pixels. */
const show = (height: number) => {
  jest.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(height)
  jest.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(400)
  const onClose = jest.fn()
  render(
    <Modal title='Rules' onClose={onClose}>
      A lot of text
    </Modal>,
  )
  return { onClose, page: screen.getByText('A lot of text') }
}

describe('components/common/modal', () => {
  afterEach(() => jest.restoreAllMocks())

  it('should let the arrow keys scroll what does not fit', () => {
    expect(show(900).page).toHaveFocus()
  })

  it('should leave the focus where it is when all of it fits', () => {
    expect(show(400).page).not.toHaveFocus()
  })

  it('should close by button and by a click beside it', () => {
    const { onClose, page } = show(400)
    fireEvent.click(page)
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    fireEvent.click(screen.getByRole('dialog', { name: 'Rules' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
