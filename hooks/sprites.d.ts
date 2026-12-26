type Sprite = { source: string; width: number; height: number; alt: string }

export const CAT: Record<'type' | 'read' | 'think' | 'nap', Sprite>
export const KITTENS: readonly Sprite[]
