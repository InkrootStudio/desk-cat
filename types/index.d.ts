/** What the main conversation is doing with a tool; null between tools. */
export type Act = 'type' | 'read' | null

/** One running subagent. It keeps its coat for as long as it runs. */
export type Kitten = { id: string; coat: number }

declare module 'claude-code' {
  interface PluginState {
    'desk-cat': { act: Act; kittens: readonly Kitten[] }
  }
}
