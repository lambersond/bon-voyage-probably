'use client'

import { useMounted } from '@/hooks/use-mounted'
import type { ReactNode } from 'react'

/** For parts that read the browser's storage, so cannot be sent as HTML. */
export function ClientOnly({ children }: Readonly<{ children: ReactNode }>) {
  return useMounted() ? children : undefined
}
