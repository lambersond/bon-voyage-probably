import { useState } from 'react'
import {
  deliver,
  dropUnsent,
  loadUnsent,
  type Delivery,
  type UnsentVoyage,
} from '@/game/voyage'
import { formatScore } from '@/utils/format'

const note = (ship: string, delivery: Delivery) => {
  if (delivery.kind === 'sending') return ''
  if (delivery.kind === 'unsent') return `${ship}: ${delivery.message}`
  return `${ship}: sent, ${formatScore(delivery.response.result.score)} points.`
}

/** Finished voyages that never reached the server, and how sending them went. */
export const useUnsentVoyages = () => {
  const [voyages, setVoyages] = useState<UnsentVoyage[]>(loadUnsent)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const sendAll = async () => {
    setBusy(true)
    setMessage('Sending...')
    const notes: string[] = []
    for (const { id, ship } of voyages) {
      const delivery = await deliver(id)
      notes.push(note(ship, delivery))
    }
    setVoyages(loadUnsent())
    setMessage(notes.join(' '))
    setBusy(false)
  }

  const forgetAll = () => {
    for (const { id } of voyages) dropUnsent(id)
    setVoyages([])
    setMessage('')
  }

  return { count: voyages.length, busy, message, sendAll, forgetAll }
}
