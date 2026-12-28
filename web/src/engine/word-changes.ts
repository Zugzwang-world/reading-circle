// What tidying did to some words, word by word: which were kept, left out, put right or added. It compares only
// what was said with what came back, so it works the same in every language and script.
export type Change = { kind: 'same' | 'out' | 'fixed' | 'in'; heard: number[]; clean: number[] } // heard, clean: places in wordsIn()

export const wordsIn = (text: string) => text.match(/\S+/g) ?? []

// Capitals and punctuation are not a change of words. Matras are marks, so they stay: की and का are two words.
const bare = (word: string) => word.normalize('NFC').toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '')

export function wordChanges(heard: string, clean: string): Change[] {
  const h = wordsIn(heard).map((w) => bare(w) || w), c = wordsIn(clean).map((w) => bare(w) || w)
  // most[i][j]: how many words the two still share from there on
  const most = Array.from({ length: h.length + 1 }, () => new Array<number>(c.length + 1).fill(0))
  for (let i = h.length - 1; i >= 0; i--)
    for (let j = c.length - 1; j >= 0; j--) most[i][j] = h[i] === c[j] ? most[i + 1][j + 1] + 1 : Math.max(most[i + 1][j], most[i][j + 1])

  const changes: Change[] = []
  let gone: number[] = [], came: number[] = [] // since the last word both have
  const settle = () => { changes.push(...between(h, c, gone, came)); gone = []; came = [] }
  let i = 0, j = 0
  while (i < h.length && j < c.length) {
    // A heard word that can be done without is let go first, so of "I I went" or a sentence begun twice the earlier one goes.
    if (most[i + 1][j] === most[i][j]) gone.push(i++)
    else if (h[i] === c[j]) { settle(); changes.push({ kind: 'same', heard: [i++], clean: [j++] }) }
    else came.push(j++)
  }
  while (i < h.length) gone.push(i++)
  while (j < c.length) came.push(j++)
  settle()
  return changes
}

// Between two shared words: which of the words that went became which of the words that came.
function between(h: string[], c: string[], gone: number[], came: number[]): Change[] {
  const pairs: { at: [number, number]; size: [number, number]; kind: 'same' | 'fixed' }[] = []
  // The most alike are paired, in order. A word written as two, or two as one, is the same words.
  const best = Array.from({ length: gone.length + 2 }, () => new Array<number>(came.length + 2).fill(0))
  const moves = (i: number, j: number) => {
    const list: { size: [number, number]; score: number; kind: 'same' | 'fixed' }[] = []
    if (i >= gone.length || j >= came.length) return list
    const like = likeness(h[gone[i]], c[came[j]])
    if (like >= 0.4) list.push({ size: [1, 1], score: like, kind: 'fixed' })
    if (i + 1 < gone.length && h[gone[i]] + h[gone[i + 1]] === c[came[j]]) list.push({ size: [2, 1], score: 2, kind: 'same' })
    if (j + 1 < came.length && c[came[j]] + c[came[j + 1]] === h[gone[i]]) list.push({ size: [1, 2], score: 2, kind: 'same' })
    return list
  }
  for (let i = gone.length; i >= 0; i--)
    for (let j = came.length; j >= 0; j--)
      best[i][j] = Math.max(i < gone.length ? best[i + 1][j] : 0, j < came.length ? best[i][j + 1] : 0, ...moves(i, j).map((m) => m.score + best[i + m.size[0]][j + m.size[1]]))
  for (let i = 0, j = 0; i < gone.length && j < came.length;) {
    const move = moves(i, j).find((m) => m.score + best[i + m.size[0]][j + m.size[1]] === best[i][j])
    if (move) { pairs.push({ at: [i, j], size: move.size, kind: move.kind }); i += move.size[0]; j += move.size[1] }
    else if (best[i + 1][j] === best[i][j]) i++
    else j++
  }

  const changes: Change[] = []
  let i = 0, j = 0
  // What no likeness could pair: a name heard in one script and written in another, or a number written in figures.
  const rest = (toI: number, toJ: number) => {
    const out = gone.slice(i, toI), added = came.slice(j, toJ)
    i = toI
    j = toJ
    // A number in figures takes the place of all the words it was said in.
    if (added.length === 1 && out.length > 1 && /\p{N}/u.test(c[added[0]])) return void changes.push({ kind: 'fixed', heard: out, clean: added })
    // Otherwise a word stands for another only when as many came as went, or they are not even in the same script.
    const swapped = out.length && added.length && (out.length === added.length || latin(h[out.at(-1)!]) !== latin(c[added[0]]))
    const n = swapped ? Math.min(out.length, added.length) : 0, early = out.length - n
    for (const w of out.slice(0, early)) changes.push({ kind: 'out', heard: [w], clean: [] })
    for (let k = 0; k < n; k++) changes.push({ kind: 'fixed', heard: [out[early + k]], clean: [added[k]] })
    for (const w of added.slice(n)) changes.push({ kind: 'in', heard: [], clean: [w] })
  }
  for (const { at: [a, b], size: [x, y], kind } of pairs) {
    rest(a, b)
    changes.push({ kind, heard: gone.slice(a, a + x), clean: came.slice(b, b + y) })
    i = a + x
    j = b + y
  }
  rest(gone.length, came.length)
  return changes
}

const latin = (word: string) => /\p{Script=Latin}/u.test(word)

// 1 for the same letters, 0 for none in common.
function likeness(a: string, b: string): number {
  const x = [...a], y = [...b]
  let row = Array.from({ length: y.length + 1 }, (_, j) => j) // the fewest changes of a letter, one row at a time
  for (let i = 1; i <= x.length; i++) {
    const next = [i]
    for (let j = 1; j <= y.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1))
    row = next
  }
  return 1 - row[y.length] / Math.max(x.length, y.length, 1)
}

/** How many words were left out and how many put right, not counting marks that stand on their own. */
export function tally(changes: Change[], heard: string): { out: number; fixed: number } {
  const words = wordsIn(heard)
  const real = (change: Change) => change.heard.some((i) => bare(words[i]))
  return { out: changes.filter((c) => c.kind === 'out' && real(c)).length, fixed: changes.filter((c) => c.kind === 'fixed' && real(c)).length }
}
