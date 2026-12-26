import { expect, mock, test } from 'claude-code/testing'

const BAND = {
  plugin: 'desk-cat',
  component: 'AbovePrompt',
  requestId: 'above-prompt',
  surface: 'desktop',
} as const

const props = (isWorking: boolean) => ({
  hasSurvey: false,
  isCollapsed: false,
  isWorking,
  maxRows: 12,
  bodyColumns: 90,
  scroll: { offset: 0, bodyRows: 12 },
  view: {},
})

const agent = (id: string, status = 'running') => ({
  id, status, description: id, type: 'general-purpose',
})

const alts = async (ui: any) =>
  (await ui.findAll({ type: 'Svg' })).map((s: any) => s.props.alt as string)

test('naps when idle and chases its tail while thinking', async $ => {
  const idle = await $.ui.mount({ ...BAND, props: props(false) } as any)
  expect(await alts(idle)).toEqual([
    'A cat napping on a cushion, off for a stroll now and then',
  ])
  await idle.unmount()

  const busy = await $.ui.mount({ ...BAND, props: props(true) } as any)
  expect(await alts(busy)).toEqual(['A cat chasing its tail'])
  await busy.unmount()
})

for (const [tool, input, alt] of [
  ['Bash', { command: 'ls' }, 'A cat batting at a keyboard'],
  ['Read', { file_path: '/a' }, 'A cat in glasses reading a book'],
] as const) {
  test(`${tool}: acts it out, holds it, then goes back to thinking`, async ($, on) => {
    const clock = mock.clock(on)
    let finish = () => {}
    on('tool.call', () => new Promise(done => {
      finish = () => done({ result: {} } as any)
    }))
    const ui = await $.ui.mount({ ...BAND, props: props(true) } as any)

    const call = $.tool.call({ tool, ...input } as any)
    await clock.advance(10)
    expect(await alts(ui)).toEqual([alt])

    finish()
    await call
    expect(await alts(ui)).toEqual([alt])
    await clock.advance(1600)
    expect(await alts(ui)).toEqual(['A cat chasing its tail'])
    await ui.unmount()
  })
}

test('one kitten for each running subagent', async ($, on) => {
  const clock = mock.clock(on)
  let agents = [agent('a'), agent('b'), agent('c', 'completed')]
  on('agent.list', () => ({ value: agents }) as any)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, props: props(true) } as any)
  expect((await alts(ui)).length).toBe(3)

  agents = ['a', 'b', 'd', 'e', 'f', 'g', 'h'].map(id => agent(id))
  await clock.advance(2100)
  expect((await alts(ui)).length).toBe(6)
  expect((await ui.find({ type: 'Text' }))?.text).toBe('+2')

  agents = []
  await clock.advance(2100)
  expect((await alts(ui)).length).toBe(1)
  await ui.unmount()
})

test("a subagent's tools don't move the cat, and results pass through", async ($, on) => {
  mock.clock(on)
  on('tool.call', () => ({ result: { stdout: 'hi' } }) as any)
  const ui = await $.ui.mount({ ...BAND, props: props(true) } as any)

  await $.tool.call({ tool: 'Bash', command: 'ls', agentId: 'a' } as any)
  expect(await alts(ui)).toEqual(['A cat chasing its tail'])

  const mine = await $.tool.call({ tool: 'Bash', command: 'ls' } as any)
  expect((mine as any).result).toEqual({ stdout: 'hi' })
  expect(await alts(ui)).toEqual(['A cat batting at a keyboard'])
  await ui.unmount()
})

test('an idle cat has the strip to roam, less what the kittens take', async ($, on) => {
  mock.clock(on)
  on('agent.list', () => ({ value: [agent('a')] }) as any)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const widths = async (bodyColumns: number) => {
    const ui = await $.ui.mount({
      ...BAND, props: { ...props(false), bodyColumns },
    } as any)
    const all = (await ui.findAll({ type: 'Svg' })).map((s: any) => s.props.width)
    await ui.unmount()
    return all
  }

  expect(await widths(90)).toEqual([720])
  expect(await widths(20)).toEqual([80])
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(await widths(90)).toEqual([668, 44])
})

test('the fullest drawing stays well inside the size a tree may have', async ($, on) => {
  const clock = mock.clock(on)
  on('agent.list', () => ({ value: ['a', 'b', 'c', 'd', 'e'].map(id => agent(id)) }) as any)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(10)

  const ui = await $.ui.mount({
    ...BAND, props: { ...props(false), bodyColumns: 200 },
  } as any)
  const all = (await ui.findAll({ type: 'Svg' })).map((s: any) => s.props)
  expect(all.length).toBe(6)
  expect(JSON.stringify(all).length < 80_000).toBe(true)
  await ui.unmount()
})
