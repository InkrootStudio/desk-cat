// Every sprite is drawn here, one letter to a pixel. '.' is empty.
// A pose is a list of [frame, milliseconds]; `svg` turns it into one SVG that
// plays itself with CSS, so the mod runs no animation timers.

const INK = {
  o: '#4a2f2a', // outline
  f: '#f2a24e', // fur
  s: '#cf7430', // stripes
  c: '#fff1dc', // cream
  p: '#f38c97', // pink
  e: '#2b1d1f', // eyes
  w: '#ffffff',
  g: '#4d6fb3', // glasses
  k: '#59607a', // keyboard
  K: '#3f455a',
  l: '#e6e9f2', // keys
  y: '#66e0c2', // pressed key
  b: '#b5475a', // book cover
  t: '#b9b2a6', // print
  d: '#ddd3c2', // page fold
  z: '#8fa8e8', // z's
  u: '#7fb4e6', // cushion
  U: '#5a8cc4',
  a: '#e8607a', // yarn
  A: '#b83f5a',
  v: '#8f7ae0', // butterfly
  m: '#ffd166',
}

const HEAD = [
  '.oo.......oo.',
  'offo.....offo',
  'ofpfooooofpfo',
  'offffsfsffffo',
  'offfffsfffffo',
]
const OPEN = ['offefffffeffo', 'offefffffeffo']
const MOUTH = ['osffccpccffso', '.offcccccffo.', '..ooooooooo..']

const FACE = [...HEAD, ...OPEN, ...MOUTH]
const LOOK_LEFT = [...HEAD, 'ofefffffefffo', 'ofefffffefffo', ...MOUTH]
const LOOK_RIGHT = [...HEAD, 'offfefffffefo', 'offfefffffefo', ...MOUTH]
const ASLEEP = [...HEAD, 'offfffffffffo', 'ofeeefffeeefo', ...MOUTH]
const BACK_OF_HEAD = [
  '.oo.......oo.',
  'offo.....offo',
  'offfooooofffo',
  'offffsfsffffo',
  'offffsfsffffo',
  'offfffsfffffo',
  'osffffsffffso',
  'offfffffffffo',
  '.offfffffffo.',
  '..ooooooooo..',
]
const glasses = (left, right) => [
  ...HEAD.slice(0, 4),
  'ofgggfffgggfo',
  `og${left}ggg${right}go`,
  'ofgggfffgggfo',
  ...MOUTH,
]
const READ_LEFT = glasses('eww', 'eww')
const READ_MID = glasses('wew', 'wew')
const READ_RIGHT = glasses('wwe', 'wwe')

const CHEST = [
  'offcccccffo',
  'offcccccffo',
  'osfcccccfso',
  'offfcccfffo',
  'osffcccffso',
  'offffcffffo',
  'offfffffffo',
  'ooooooooooo',
]
const RUMP = [
  'offffsffffo',
  'offfsssfffo',
  'offffsffffo',
  'offfsssfffo',
  'offffsffffo',
  'offfffffffo',
  '.ooooooooo.',
]

const KEYBOARD = [
  '.kkkkkkkkkkkkkkkkkkkkkkk.',
  'kllkllkllkllkllkllkllkllk',
  'kkkkkkkkkkkkkkkkkkkkkkkkk',
  'klkllkllkllllllkllkllkllk',
  'KKKKKKKKKKKKKKKKKKKKKKKKK',
]
const BOOK = [
  '.wwwwwwwwww.wwwwwwwwww.',
  'bwwwwwwwwwwdwwwwwwwwwwb',
  'bwttttttttwdwttttttttwb',
  'bwwwwwwwwwwdwwwwwwwwwwb',
  'bwtttttttwwdwtttttttwwb',
  'bwwwwwwwwwwdwwwwwwwwwwb',
  'bwttttttwwwdwttttttttwb',
  'bwwwwwwwwwwdwwwwwwwwwwb',
  'bbbbbbbbbbbbbbbbbbbbbbb',
]
const PAGE_RIGHT = ['.....ddd', '..dddwwd', '.dwwwwwd', 'dwwwwwd.', 'dwwwwd..', 'dwwdd...', 'ddd.....']
const PAGE_UP = ['ddd', 'dwd', 'dwd', 'dwd', 'dwd', 'dwd', 'dwd', 'dwd', 'ddd']

const SIDE = [
  '..oooooooooooooooo..',
  '.offsfffsfffsfffffo.',
  'offfsfffsfffsffffffo',
  'offfsfffsfffsffffffo',
  'offffffffffffffffffo',
  'offffccccccccccffffo',
  '.oooooooooooooooooo.',
]
const LEG = ['offo', 'offo', 'occo', '.oo.']

const CURLED = [
  '........ooooooooooo.......',
  '.....ooofffsfffsfffooo....',
  '...oofffffssffssfffffsoo..',
  '..offffffffsfffsffffssffo.',
  '.offfffffffffffffffffffffo',
  '.offfffffffffffffffffffffo',
  '.offfffffffffffffffffffffo',
  '..offffffffffffffffffffoo.',
  '...oooooooooooooooooooo...',
]
const CUSHION = [
  '..uuuuuuuuuuuuuuuuuuuuuuuuuuuuuu..',
  '.uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu.',
  'UuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuU',
  '.UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU.',
]
const Z_BIG = ['zzzz', '..z.', '.z..', 'zzzz']
const Z_SMALL = ['zzz', '.z.', 'zzz']

const flip = rows => rows.map(row => [...row].reverse().join(''))

// A frame under construction: stamps go on in order, later ones on top.
const canvas = (width, height) => {
  const cells = Array.from({ length: height }, () => Array(width).fill('.'))
  const put = (x, y, ink) => {
    if (x >= 0 && y >= 0 && x < width && y < height) cells[y][x] = ink
  }
  const self = {
    width,
    height,
    cells,
    stamp(rows, x, y) {
      rows.forEach((row, dy) =>
        [...row].forEach((ink, dx) => ink !== '.' && put(x + dx, y + dy, ink)),
      )
      return self
    },
    // A tail or an arm: a two-pixel line of fur through the points, outlined,
    // with a cream tip.
    limb(points, isStriped = true) {
      const path = []
      for (let i = 1; i < points.length; i += 1) {
        const [ax, ay] = points[i - 1]
        const [bx, by] = points[i]
        const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1)
        for (let k = 0; k <= n; k += 1) {
          path.push([
            Math.round(ax + ((bx - ax) * k) / n),
            Math.round(ay + ((by - ay) * k) / n),
          ])
        }
      }
      for (const [x, y] of path) {
        for (const [dx, dy] of [[0, -1], [1, -1], [-1, 0], [2, 0], [-1, 1], [2, 1], [0, 2], [1, 2]]) {
          put(x + dx, y + dy, 'o')
        }
      }
      path.forEach(([x, y], i) => {
        const ink = i >= path.length - 3 ? 'c' : isStriped && i % 6 === 4 ? 's' : 'f'
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(x + dx, y + dy, ink)
      })
      return self
    },
    mirror() {
      cells.forEach(row => row.reverse())
      return self
    },
  }
  return self
}

// ---- The cat ---------------------------------------------------------------

const W = 40
const H = 26

const typing = () => {
  const frame = (side, reach, face, wag) => {
    const c = canvas(W, H)
    const left = side === 'left'
    c.limb([[26, 20], [30, 19], [32, 15], [31 + wag, 10]])
    c.stamp(CHEST, 14, 13).stamp(face, 13, left ? 3 : 4)
    c.stamp(KEYBOARD, 7, 21)
    const lx = 10 - (left ? reach : 0)
    const rx = 27 + (left ? 0 : reach)
    const shoulder = 15
    c.limb([[14, shoulder], [lx, left ? 17 : 14], [lx, left ? 20 : 11]], false)
    c.limb([[23, shoulder], [rx, left ? 14 : 17], [rx, left ? 11 : 20]], false)
    const hit = left ? lx : rx
    c.stamp(['yy..yy'], hit - 2, 22)
    // a little knock off the keys
    c.stamp(['y', '.', 'y'], left ? hit - 4 : hit + 5, 16)
    return c
  }
  return [
    [frame('left', 0, LOOK_LEFT, 0), 130],
    [frame('right', 0, LOOK_RIGHT, 0), 130],
    [frame('left', 3, LOOK_LEFT, 1), 130],
    [frame('right', 2, LOOK_RIGHT, 1), 130],
    [frame('left', 1, LOOK_LEFT, 0), 130],
    [frame('right', 3, LOOK_RIGHT, -1), 130],
  ]
}

const reading = () => {
  const frame = (face, page, wag = 0) => {
    const c = canvas(W, H)
    c.limb([[26, 21], [31, 20], [33, 16], [33 + wag, 11]])
    c.stamp(CHEST, 14, 11).stamp(face, 13, 2).stamp(BOOK, 8, 17)
    if (page === 'right') c.stamp(PAGE_RIGHT, 20, 16)
    if (page === 'up') c.stamp(PAGE_UP, 18, 14)
    if (page === 'left') c.stamp(flip(PAGE_RIGHT), 11, 16)
    c.stamp(['.oo.', 'occo', 'occo', '.oo.'], 7, 19)
    c.stamp(['.oo.', 'occo', 'occo', '.oo.'], 28, 19)
    return c
  }
  return [
    [frame(READ_LEFT), 450],
    [frame(READ_MID), 350],
    [frame(READ_RIGHT), 450],
    [frame(READ_LEFT, null, 1), 450],
    [frame(READ_MID, null, 1), 350],
    [frame(READ_RIGHT, null, 1), 450],
    [frame(READ_RIGHT, 'right'), 110],
    [frame(READ_MID, 'up'), 110],
    [frame(READ_LEFT, 'left'), 110],
  ]
}

const chasing = () => {
  // Side on: the tail arcs over the back, its tip just out of reach.
  const side = (stride, bob) => {
    const c = canvas(W, H)
    const legs = stride ? [6, 10, 19, 23] : [8, 11, 17, 21]
    legs.forEach((x, i) => c.stamp(LEG, x, stride && i % 2 ? 21 : 22))
    c.limb([[7, 17], [4, 13], [5, 8], [10, 4], [16, 4], [19, 6]])
    c.stamp(SIDE, 6, 16 + bob).stamp(LOOK_LEFT, 20, 9 + bob)
    legs.forEach(x => c.stamp(['ff'], x + 1, 22 + bob).stamp(['ff'], x + 1, 22))
    return c
  }
  const front = canvas(W, H)
    .limb([[23, 17], [29, 16], [31, 11], [28, 6]])
    .stamp(CHEST, 14, 16)
    .stamp(LEG, 14, 22)
    .stamp(LEG, 21, 22)
    .stamp(LOOK_RIGHT, 13, 7)
  const back = canvas(W, H)
    .stamp(BACK_OF_HEAD, 13, 6)
    .stamp(RUMP, 14, 16)
    .stamp(LEG, 14, 22)
    .stamp(LEG, 21, 22)
    .limb([[19, 19], [13, 19], [9, 15], [10, 10]])
  return [
    [side(true, 0), 120],
    [side(false, -1), 120],
    [front, 110],
    [side(true, 0).mirror(), 120],
    [side(false, -1).mirror(), 120],
    [back, 110],
  ]
}

const napping = () => {
  const frame = (breath, zs) => {
    const c = canvas(W, H)
    c.stamp(CUSHION, 3, 22)
    c.stamp(CURLED, 9, 14 - breath)
    if (breath) c.stamp(CURLED.slice(4), 9, 18)
    c.stamp(ASLEEP, 5, 13)
    c.limb([[32, 20], [27, 21], [21, 21], [19, 20]])
    for (const [z, x, y] of zs) c.stamp(z, x, y)
    return c
  }
  return [
    [frame(0, []), 700],
    [frame(1, [[Z_SMALL, 20, 9]]), 700],
    [frame(1, [[Z_SMALL, 22, 6]]), 700],
    [frame(0, [[Z_SMALL, 20, 9], [Z_BIG, 24, 3]]), 700],
    [frame(0, [[Z_SMALL, 22, 6], [Z_BIG, 27, 0]]), 700],
    [frame(1, [[Z_BIG, 24, 3]]), 700],
    [frame(1, [[Z_BIG, 27, 0]]), 700],
  ]
}

// Out and about, always facing right; the stage turns her round.
const outdoors = (legs, lifted, tail, face, up = 0, bob = 0) => {
  const c = canvas(W, H)
  legs.forEach((x, i) => c.stamp(LEG, x, (lifted.includes(i) ? 21 : 22) - up))
  c.limb(tail.map(([x, y]) => [x, y - up]))
  c.stamp(SIDE, 6, 16 + bob - up).stamp(face, 20, 9 + bob - up)
  legs.forEach(x => c.stamp(['ff'], x + 1, 22 + bob - up).stamp(['ff'], x + 1, 22 - up))
  return c
}

const TAIL_UP = [[7, 17], [4, 14], [4, 10], [6, 6]]
const TAIL_UP_SWAY = [[7, 17], [4, 14], [3, 10], [3, 6]]
const TAIL_BACK = [[7, 17], [4, 16], [2, 13]]

const walking = () => [
  [outdoors([6, 10, 19, 23], [1, 3], TAIL_UP, LOOK_RIGHT), 170],
  [outdoors([8, 11, 17, 21], [], TAIL_UP, LOOK_RIGHT, 0, -1), 170],
  [outdoors([6, 10, 19, 23], [0, 2], TAIL_UP_SWAY, LOOK_RIGHT), 170],
  [outdoors([8, 11, 17, 21], [], TAIL_UP_SWAY, LOOK_RIGHT, 0, -1), 170],
]

const running = () => [
  [outdoors([4, 8, 21, 24], [0, 3], TAIL_BACK, LOOK_RIGHT, 1), 90],
  [outdoors([10, 12, 15, 17], [], TAIL_BACK, LOOK_RIGHT, 0, -1), 90],
]

const leaping = () => [[outdoors([4, 7, 22, 25], [2, 3], TAIL_BACK, LOOK_RIGHT, 6), 1000]]

const sitting = () => {
  const frame = (face, tip) =>
    canvas(W, H)
      .limb([[23, 22], [29, 22], [32, 19], [32 + tip, 14]])
      .stamp(CHEST, 14, 16)
      .stamp(LEG, 14, 22)
      .stamp(LEG, 21, 22)
      .stamp(face, 13, 7)
  return [
    [frame(FACE, 0), 500],
    [frame(ASLEEP, 1), 140],
    [frame(LOOK_RIGHT, 1), 500],
  ]
}

const cushion = () => [[canvas(W, H).stamp(CUSHION, 3, 22), 1000]]

const BUTTERFLY_OPEN = ['vv...vv', 'vmv.vmv', '.vvovv.', '.vmomv.', '.vv.vv.']
const BUTTERFLY_SHUT = ['..v.v..', '..vov..', '..vov..', '..vov..', '..v.v..']
const fluttering = () => [
  [canvas(7, 5).stamp(BUTTERFLY_OPEN, 0, 0), 110],
  [canvas(7, 5).stamp(BUTTERFLY_SHUT, 0, 0), 90],
]

// ---- The kittens -----------------------------------------------------------

const KITTEN_HEAD = ['.o.....o.', 'ofo...ofo', 'ofpooopfo', 'offfsfffo']
const KITTEN_AWAKE = [...KITTEN_HEAD, 'ofefffefo', 'offcpcffo', '.ooooooo.']
const KITTEN_BLINK = [...KITTEN_HEAD, 'offfffffo', 'ofecpcefo', '.ooooooo.']
const KITTEN_BODY = ['.offcffo.', '.ofcccfo.', '.offcffo.', '.ofofofo.', '..oo.oo..']
const YARN = [
  ['.aaa.', 'aAaaa', 'aaAaa', 'aaaAa', '.aaa.'],
  ['.aaa.', 'aaaAa', 'aaAaa', 'aAaaa', '.aaa.'],
]

const KW = 22
const KH = 16

const kittenPlay = () => {
  const frame = (face, bob, ball, roll, paw) => {
    const c = canvas(KW, KH)
    c.limb([[2, 12], [1, 9 - bob]])
    c.stamp(KITTEN_BODY, 2, 11).stamp(face, 2, 5 - bob)
    c.stamp(YARN[roll], ball, 11)
    if (paw) c.stamp(['ooo.', 'fffo', 'ooo.'], 9, 11)
    return c
  }
  return [
    [frame(KITTEN_AWAKE, 0, 12, 0, false), 260],
    [frame(KITTEN_AWAKE, 1, 13, 0, true), 160],
    [frame(KITTEN_AWAKE, 0, 15, 1, true), 160],
    [frame(KITTEN_AWAKE, 0, 17, 0, false), 260],
    [frame(KITTEN_BLINK, 0, 16, 1, false), 160],
    [frame(KITTEN_AWAKE, 1, 14, 0, false), 200],
  ]
}

// Outline, fur, stripe, chest and yarn of each litter mate.
const COATS = [
  { o: '#3a3f4b', f: '#9aa3b5', s: '#737d92', c: '#eef1f7', a: '#e8607a', A: '#b83f5a' },
  { o: '#5a4334', f: '#fff3e0', s: '#e9c9a0', c: '#ffffff', a: '#66b8e0', A: '#3f8bb5' },
  { o: '#6b6f80', f: '#3a3d4a', s: '#2b2d38', c: '#ffffff', e: '#ffe27a', a: '#7ed09a', A: '#4d9f6b' },
  { o: '#4a2f2a', f: '#f2a24e', s: '#cf7430', c: '#fff1dc', a: '#a98be8', A: '#7c5cc4' },
  { o: '#3d2a22', f: '#a8744f', s: '#7f5237', c: '#f3dcc2', a: '#f0c14b', A: '#c4932a' },
]

// ---- Frames to SVG ---------------------------------------------------------

// One path to a colour: each run of pixels is a stroke one pixel thick.
const paint = (frame, inks) => {
  const paths = {}
  frame.cells.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const ink = row[x]
      let end = x + 1
      while (end < row.length && row[end] === ink) end += 1
      if (ink !== '.') paths[ink] = `${paths[ink] ?? ''}M${x} ${y}.5h${end - x}`
      x = end
    }
  })
  return Object.entries(paths)
    .map(([ink, d]) => `<path stroke="${inks[ink]}" d="${d}"/>`)
    .join('')
}

// Frames as a stack of groups that take turns: `id` keeps their CSS apart.
const reel = (frames, id = '', inks = INK, delay = 0) => {
  const total = frames.reduce((sum, [, ms]) => sum + ms, 0)
  const pct = ms => `${+((ms / total) * 100).toFixed(3)}%`
  let at = 0
  let css = ''
  let body = ''
  frames.forEach(([frame, ms], i) => {
    const from = at
    at += ms
    if (frames.length > 1) {
      const steps = [
        from > 0 ? '0%{visibility:hidden}' : '',
        `${pct(from)}{visibility:visible}`,
        at < total ? `${pct(at)}{visibility:hidden}` : '',
      ].join('')
      css += `@keyframes k${id}${i}{${steps}}.f${id}${i}{animation:k${id}${i} ${total}ms step-end ${-delay}ms infinite}`
    }
    body += `<g class="${i > 0 ? 'f ' : ''}f${id}${i}">${paint(frame, inks)}</g>`
  })
  return { css, body }
}

// With motion off, or CSS stripped of its animation, the first frame stands.
const BASE_CSS = '.f{visibility:hidden}'
const STILL_CSS = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}'

const svg = (frames, scale, inks = INK, delay = 0) => {
  const { width, height } = frames[0][0]
  const { css, body } = reel(frames, '', inks, delay)
  return {
    source: `<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges"><style>${BASE_CSS}${css}${STILL_CSS}</style>${body}</svg>`,
    width: width * scale,
    height: height * scale,
  }
}

const SCALE = 2

export const CAT = {
  type: { ...svg(typing(), SCALE), alt: 'A cat batting at a keyboard' },
  read: { ...svg(reading(), SCALE), alt: 'A cat in glasses reading a book' },
  think: { ...svg(chasing(), SCALE), alt: 'A cat chasing its tail' },
  nap: { ...svg(napping(), SCALE), alt: 'A cat napping on a cushion' },
}

// Each kitten starts at its own point of the loop, so they don't move as one.
export const KITTENS = COATS.map((coat, i) => ({
  ...svg(kittenPlay(), SCALE, { ...INK, ...coat }, i * 370),
  alt: 'A kitten playing with yarn',
}))

// ---- The idle stage --------------------------------------------------------

const CAT_W = W * SCALE
const WALK = 45 // pixels a second
const RUN = 130
const FIRST_NAP = 20_000
const NAP = 40_000

/** The narrowest strip worth a stroll; below it she just naps. */
export const MIN_STAGE = 200

// What an idle cat does, over and over: nap, stroll to the far end and back,
// nap, chase a butterfly to the far end, walk home. Places are written against
// the drawing's own width (100vw), so she turns at the edge wherever that is.
export const stage = width => {
  const HOME = '0px'
  const FAR = `calc(100vw - ${CAT_W}px)`
  const distance = width - CAT_W
  const stroll = Math.round((distance / WALK) * 1000)
  const dash = Math.round((distance / RUN) * 1000)

  // [pose, how long, where she ends up, which way she faces]
  const script = [
    ['nap', FIRST_NAP, HOME, 1],
    ['sit', 1300, HOME, 1],
    ['walk', stroll, FAR, 1],
    ['sit', 2200, FAR, 1],
    ['walk', stroll, HOME, -1],
    ['sit', 1100, HOME, 1],
    ['nap', NAP, HOME, 1],
    ['sit', 1500, HOME, 1],
    ['run', dash, FAR, 1],
    ['leap', 420, FAR, 1],
    ['sit', 2600, FAR, 1],
    ['walk', stroll, HOME, -1],
    ['sit', 1100, HOME, 1],
  ]
  const total = script.reduce((sum, [, ms]) => sum + ms, 0)
  const pct = ms => `${+((ms / total) * 100).toFixed(4)}%`

  const starts = []
  script.reduce((at, [, ms]) => (starts.push(at), at + ms), 0)
  const chase = script.findIndex(([pose]) => pose === 'run')

  // Each pose is up only in its own scenes.
  const shows = pose =>
    script
      .map(([p], i) => `${pct(starts[i])}{opacity:${p === pose ? 1 : 0}}`)
      .join('')

  // Two pixels a step, so she stays on the grid.
  const steps = `steps(${Math.max(1, Math.round(distance / 2))})`
  let here = HOME
  const travel = script
    .map(([, , there], i) => {
      const line = `${pct(starts[i])}{transform:translateX(${here});animation-timing-function:${here === there ? 'step-end' : steps}}`
      here = there
      return line
    })
    .join('')
  const facing = script
    .map(([, , , way], i) => `${pct(starts[i])}{transform:scaleX(${way})}`)
    .join('')

  // The butterfly drifts in over the sleeping cat, leads her down the strip
  // just out of reach, and is up and away as she leaps.
  const off = starts[chase]
  const flight = [
    [0, '100vw', -20],
    [off - 8000, '100vw', 4],
    [off - 2500, '74px', 6],
    [off, '84px', 14],
    [off + dash, 'calc(100vw - 16px)', 16],
    [off + dash + 420, 'calc(100vw - 30px)', -20],
    [total, '100vw', -20],
  ]
    .map(([ms, x, y]) => `${pct(ms)}{transform:translate(${x},${y}px)}`)
    .join('')

  const loop = (name, frames, timing) =>
    `@keyframes ${name}{${frames}}.${name}{animation:${name} ${total}ms ${timing} infinite}`

  const poses = { nap: napping(), sit: sitting(), walk: walking(), run: running(), leap: leaping() }
  let css = BASE_CSS
  const pose = name => {
    const { css: own, body } = reel(poses[name], name)
    css += own + loop(`on-${name}`, shows(name), 'step-end')
    return `<g class="on-${name}"${name === 'nap' ? '' : ' opacity="0"'}>${body}</g>`
  }

  const napper = pose('nap')
  const roamer = ['sit', 'walk', 'run', 'leap'].map(pose).join('')
  const wings = reel(fluttering(), 'fly')
  css += wings.css
  css += loop('travel', travel, 'linear') + loop('facing', facing, 'step-end')
  css += loop('flight', flight, 'linear')
  css += `.facing{transform-origin:${CAT_W / 2}px 0}`
  css += '@keyframes bob{to{transform:translateY(-7px)}}.bob{animation:bob 420ms ease-in-out infinite alternate}'
  css += STILL_CSS

  const big = `<g transform="scale(${SCALE})">`
  return {
    source:
      `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${H * SCALE}" shape-rendering="crispEdges"><style>${css}</style>` +
      `${big}${reel(cushion(), 'bed').body}${napper}</g>` +
      `<g class="travel"><g class="facing">${big}${roamer}</g></g></g>` +
      `<g class="flight" transform="translate(-40,-40)"><g class="bob">${big}${wings.body}</g></g></g></svg>`,
    width,
    height: H * SCALE,
    alt: 'A cat napping on a cushion, off for a stroll now and then',
  }
}
