import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Act, Kitten } from '../types'
import { CAT, KITTENS, MIN_STAGE, stage } from './sprites.js'

const act = atom({ plugin: 'desk-cat', key: 'act' } as const, null as Act)
const kittens = atom(
  { plugin: 'desk-cat', key: 'kittens' } as const,
  [] as readonly Kitten[],
)

// Only a tool's name is looked at, never what it was given or what it answered.
const ACTS: Record<string, Act> = {
  Bash: 'type',
  PowerShell: 'type',
  Edit: 'type',
  Write: 'type',
  NotebookEdit: 'type',
  Read: 'read',
  Grep: 'read',
  Glob: 'read',
  WebFetch: 'read',
  WebSearch: 'read',
}

// A file reads in milliseconds: hold each act long enough to be seen.
const HOLD_MS = 1500
// While subagents run, look again this often, so none is left behind.
const RECOUNT_MS = 2000
// The most kittens drawn; the rest are a number beside them.
const MAX_KITTENS = 5
// The app gives the strip's width in columns, each about this many pixels.
const COLUMN_PX = 8
// What a kitten or the count beside them takes off the idle cat's strip.
const KITTEN_PX = 52

const running = new Map<number, Act>()
let calls = 0
let shown: Act = null
let shownAt = 0
let hold: Timer | undefined
let recount: Timer | undefined

// Shows the newest tool still running, once the act on show has had its time.
const settle = async ($: EngineInterface): Promise<void> => {
  const now = await $.clock.now()
  const want = [...running.values()].at(-1) ?? null
  if (want === shown) return

  const left = shown === null ? 0 : shownAt + HOLD_MS - now
  if (left > 0) {
    hold ??= $.clock.after(left, () => {
      hold = undefined
      void settle($)
    })
    return
  }

  shown = want
  shownAt = now
  await update($, act, () => want)
}

const countKittens = async ($: EngineInterface): Promise<void> => {
  const ids = (await $.agent.list())
    .filter(agent => ['pending', 'running', 'waiting'].includes(agent.status))
    .map(agent => agent.id)

  const before = await read($, kittens)
  const isSame =
    before.length === ids.length && before.every(k => ids.includes(k.id))

  if (!isSame) {
    await update($, kittens, old => {
      const litter = old.filter(k => ids.includes(k.id))
      for (const id of ids) {
        if (litter.some(k => k.id === id)) continue
        const free = KITTENS.findIndex((_, i) => !litter.some(k => k.coat === i))
        litter.push({ id, coat: free < 0 ? litter.length % KITTENS.length : free })
      }
      return litter
    })
  }

  if (ids.length > 0) {
    recount ??= $.clock.every(RECOUNT_MS, () => void countKittens($))
  } else {
    recount?.cancel()
    recount = undefined
  }
}

export const register: Register = on => {
  // After a reload nothing is known to be running, whatever was stored.
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await update($, act, () => null)
    await countKittens($)
    return result
  })

  on('tool.call', async ($, e, next) => {
    const doing = ACTS[e.tool]
    // A subagent's tools are its kitten's business, not the cat's.
    if (e.agentId !== undefined || !doing) return next(e)

    const call = (calls += 1)
    running.set(call, doing)
    await settle($)
    try {
      return await next(e)
    } finally {
      running.delete(call)
      await settle($)
    }
  })

  on('agent.spawn', async ($, e, next) => {
    const result = await next(e)
    await countKittens($)
    return result
  })

  on('turn.start', async ($, e, next) => {
    const result = await next(e)
    if (e.agentId !== undefined) await countKittens($)
    return result
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    if (e.agentId !== undefined) await countKittens($)
    return result
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // The terminal draws no SVG, and a survey has the band to itself.
    if (e.surface === 'terminal' || e.props.hasSurvey) return next(e)

    const doing = await read($, act)
    const litter = await read($, kittens)
    const extra = litter.length - MAX_KITTENS
    const room =
      e.props.bodyColumns * COLUMN_PX -
      Math.min(litter.length, MAX_KITTENS + 1) * KITTEN_PX
    const cat = e.props.isWorking
      ? CAT[doing ?? 'think']
      : room < MIN_STAGE
        ? CAT.nap
        : stage(room)
    const { Box, Svg, Text } = $.ui.resolve(e)

    return (
      <Box alignItems="flex-end" gap={1}>
        <Svg {...cat} />
        {litter.slice(0, MAX_KITTENS).map(kitten => (
          <Svg {...KITTENS[kitten.coat]!} />
        ))}
        {extra > 0 ? <Text dimColor>+{extra}</Text> : null}
      </Box>
    )
  })
}
