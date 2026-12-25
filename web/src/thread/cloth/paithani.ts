// Scripture. Paithani silk from Maharashtra: small zari motifs on turmeric, a coloured side border, and a rich end-piece.
// Its motifs are built thread by thread, so every curve is a little staircase.
import { between, mix, pick, thin, type Loom } from './loom'
import { weave } from './weave'

const lotus = ['......a......', '.....aba.....', '..a..aba..a..', '.aba.aba.aba.', '.abbaabaabba.', '..abbabacba..', '...abbbbba...', '....ggggg....', '..gg..g..gg..']
const peacock = [
  '..............g.g..', '...............g...', '..............bb...', '.............bbbz..', '.............bb....', '............bbb....', '.aaa.......bbbb....',
  'aacaaa....bbbbb....', '.aaacaaaabbbbbb....', '...aaacaabbbbb.....', '.....aaaabbbb......', '........abbb.......', '.........z.z.......', '........zz.zz......',
]
const mango = ['...aaa..', '..abbba.', '.abccba.', '.abcbba.', '.abbba..', '..aba...', '...a....', '..g.g...']
const flower = ['...a...', '.a.b.a.', '..bcb..', 'abcccba', '..bcb..', '.a.b.a.', '...a...']
const drop = ['..a..', '.aba.', 'abcba', '.aba.', '..a..']

type Colours = Record<string, string>
function stitchMotif({ ctx, rand, dye }: Loom, rows: string[], cx: number, cy: number, cell: number, colours: Colours, flip = false) {
  const wide = rows[0].length, x0 = cx - (wide * cell) / 2, y0 = cy - (rows.length * cell) / 2
  rows.forEach((row, j) => {
    for (let i = 0; i < wide; i++) {
      const colour = colours[row[flip ? wide - 1 - i : i]]
      if (!colour) continue
      ctx.fillStyle = mix(colour, dye.cotton, rand() * 0.16)
      ctx.fillRect(x0 + i * cell, y0 + j * cell, cell + 0.25, cell + 0.25)
    }
  })
}

export function paithani(loom: Loom) {
  const { ctx, w, h, s, choose, rand, dye } = loom
  const accent = pick(choose, [dye.madder, dye.lacDeep, dye.leaf, dye.tealDeep] as const)
  const accentDeep = mix(accent, dye.indigo950, 0.32)
  const second = accent === dye.leaf ? dye.madder : dye.leaf
  const cell = Math.max(1, 1.75 * s)

  // Silk shot with a second colour: the ground shimmers in broad soft stripes.
  ctx.fillStyle = mix(dye.turmeric, dye.turmericDeep, 0.18)
  ctx.fillRect(0, 0, w, h)
  for (let x = 0; x < w; x += 3 * s) {
    ctx.fillStyle = thin(rand() < 0.5 ? dye.turmericLight : dye.turmericDeep, between(rand, 0.03, 0.2))
    ctx.fillRect(x, 0, 3 * s, h)
  }

  const side = Math.max(9, between(choose, 21, 29) * s)
  const end = Math.min(h * 0.42, between(choose, 54, 72) * s)
  const buti = pick(choose, [flower, mango, drop])
  const gap = between(choose, 25, 34) * s
  const mark: Colours = { a: accentDeep, b: accent, c: dye.zari, g: second }
  for (let row = 0, y = gap * 0.65; y < h - end - gap * 0.35; row++, y += gap * 0.78) {
    for (let x = side + gap * (row % 2 ? 0.95 : 0.45); x < w - gap * 0.32; x += gap) stitchMotif(loom, buti, x, y, cell * 0.92, mark, row % 2 === 1)
  }

  // The side border: a coconut row in zari, guarded by fine lines.
  ctx.fillStyle = accent
  ctx.fillRect(0, 0, side, h)
  const teeth = Math.max(4, Math.round(side * 0.62 / cell))
  for (let y = 0; y < h; y += cell) {
    const step = Math.round(y / cell) % (teeth * 2)
    const reach = (step < teeth ? step : teeth * 2 - step) * cell * 0.9
    ctx.fillStyle = mix(dye.zari, dye.turmericDeep, rand() * 0.35)
    ctx.fillRect(side * 0.86 - reach, y, reach, cell + 0.2)
    ctx.fillStyle = accentDeep
    if (reach > cell * 3) ctx.fillRect(side * 0.86 - reach * 0.5, y, reach * 0.28, cell + 0.2)
  }
  for (const [at, wide, colour] of [[0.03, 0.05, dye.zari], [0.88, 0.05, accentDeep], [0.95, 0.07, dye.zari]] as const) {
    ctx.fillStyle = colour
    ctx.fillRect(side * at, 0, Math.max(1, side * wide), h)
  }

  // The end-piece, with peacocks or lotuses.
  const top = h - end
  ctx.fillStyle = accent
  ctx.fillRect(0, top, w, end)
  const bands: [number, number, string][] = [[0, 0.035, dye.zari], [0.055, 0.05, second], [0.12, 0.025, dye.zari], [0.84, 0.025, dye.zari], [0.88, 0.05, second], [0.95, 0.05, dye.zari]]
  for (const [at, tall, colour] of bands) {
    ctx.fillStyle = colour
    ctx.fillRect(0, top + end * at, w, Math.max(1, end * tall))
  }
  const big = pick(choose, [peacock, lotus])
  const size = (end * 0.56) / big.length
  const step = size * (big[0].length + 3)
  const count = Math.max(1, Math.floor(w / step))
  const bright: Colours = { a: dye.zari, b: big === lotus ? mix(dye.lac, dye.cotton, 0.35) : mix(second === dye.leaf ? dye.teal : dye.lac, dye.cotton, 0.3), c: accentDeep, g: mix(dye.leaf, dye.zari, 0.45), z: dye.zari }
  for (let i = 0; i < count; i++) stitchMotif(loom, big, ((i + 0.5) * w) / count, top + end * 0.49, size, bright, i % 2 === 1)

  weave(loom, { thread: 0.8, depth: 0.16, slubs: 0.12 })
}
