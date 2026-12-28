import { Modal } from '../common/modal'

/** Asks first, when a new voyage takes the place of the one that is saved. */
export function ReplaceVoyage({
  shipName,
  onStart,
  onClose,
}: Readonly<{ shipName: string; onStart: () => void; onClose: () => void }>) {
  return (
    <Modal title='New voyage' onClose={onClose}>
      <p>
        You&apos;re still aboard the {shipName}. A new voyage will replace that
        one.
      </p>
      <div className='mt-4 flex flex-wrap gap-3'>
        <button type='button' className='btn btn-coral' onClick={onStart}>
          Start a new one
        </button>
        <button type='button' className='btn btn-paper' onClick={onClose}>
          Never mind
        </button>
      </div>
    </Modal>
  )
}
