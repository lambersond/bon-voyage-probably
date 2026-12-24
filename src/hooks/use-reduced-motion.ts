import { useMedia } from './use-media'
import { REDUCED_MOTION } from '@/utils/reduced-motion'

export const useReducedMotion = () => useMedia(REDUCED_MOTION)
