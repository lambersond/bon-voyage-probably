export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/** For code outside React. Components use `useReducedMotion`. */
export const prefersReducedMotion = () => matchMedia(REDUCED_MOTION).matches
