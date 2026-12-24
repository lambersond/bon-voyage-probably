'use client'

import { useLayoutEffect } from 'react'
import { installTestHook } from '@/game/test-hook'

export function TestHook() {
  useLayoutEffect(installTestHook, [])
  return <></>
}
