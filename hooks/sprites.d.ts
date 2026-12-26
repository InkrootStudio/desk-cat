type Sprite = { source: string; width: number; height: number; alt: string }

export const CAT: Record<'type' | 'read' | 'think' | 'nap', Sprite>
export const KITTENS: readonly Sprite[]

/** The narrowest strip, in pixels, an idle cat goes for a stroll in. */
export const MIN_STAGE: number
/** The idle cat on a strip this many pixels wide. */
export const stage: (width: number) => Sprite
