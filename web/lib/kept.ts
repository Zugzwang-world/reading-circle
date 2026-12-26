// Replies from Sarvam that are the same for every reader, kept so that a page is paid for once and not once for every
// start of the server. A reply is found again by the exact request that brought it: change a line or an instruction and
// it is asked for anew. Only what runs inside remember() is kept; what a reader says or writes never is.
// On your own computer they are files, in the folder KEPT_REPLIES names (dev-api.ts sets it).
// Online they are in Vercel's shared cache for two weeks. Anywhere else, as in the tests, nothing is kept.
import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import { rmSync } from 'node:fs'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { getCache, waitUntil } from '@vercel/functions'

type Shelf = { find(name: string): Promise<unknown>; keep(name: string, data: unknown): Promise<void>; drop(name: string): void }

const inFolder = (folder: string): Shelf => {
  const file = (name: string) => join(folder, `${name}.json`)
  return {
    find: async (name) => JSON.parse(await readFile(file(name), 'utf8')),
    async keep(name, data) {
      await mkdir(folder, { recursive: true })
      const half = `${file(name)}.${process.pid}`
      await writeFile(half, JSON.stringify(data))
      await rename(half, file(name)) // two servers may write the same reply; neither may read half of one
    },
    drop: (name) => rmSync(file(name), { force: true }),
  }
}
const TWO_WEEKS = 14 * 24 * 60 * 60
const shared = () => getCache({ namespace: 'replies' })
const online: Shelf = {
  find: (name) => shared().get(name),
  keep: (name, data) => shared().set(name, data, { ttl: TWO_WEEKS }),
  drop: (name) => waitUntil(shared().delete(name)),
}
const shelf = (): Shelf | undefined => (process.env.KEPT_REPLIES ? inFolder(process.env.KEPT_REPLIES) : process.env.VERCEL ? online : undefined)

// One piece of work: the replies it used or will keep, and how many were asked of Sarvam just now.
export type Run = { names: Set<string>; brought: Map<string, unknown>; fresh: number; inside?: Run }
const runs = new AsyncLocalStorage<Run>()

export const newRun = (): Run => ({ names: new Set(), brought: new Map(), fresh: 0, inside: runs.getStore() })
export const within = <T>(run: Run, work: () => Promise<T>): Promise<T> => runs.run(run, work)

const nameOf = (path: string, body: object) => createHash('sha256').update(path + JSON.stringify(body)).digest('hex').slice(0, 40)

export async function findKept(path: string, body: object): Promise<unknown> {
  const run = runs.getStore()
  const from = shelf()
  if (!run || !from) return undefined
  const name = nameOf(path, body)
  try {
    const data = await from.find(name)
    if (data) run.names.add(name)
    return data ?? undefined
  } catch {
    return undefined // not there yet, or not readable: Sarvam is asked
  }
}

export function noteFresh(path: string, body: object | null, data: unknown): void {
  const run = runs.getStore()
  for (let r = run; r; r = r.inside) r.fresh++
  if (run && body && shelf()) run.brought.set(nameOf(path, body), data)
}

// Kept only once the whole piece of work came out well, so a reply that led nowhere is not found again tomorrow.
export async function keepRun(run: Run): Promise<void> {
  const to = shelf()
  if (!to || !run.brought.size) return
  try {
    for (const [name, data] of run.brought) {
      await to.keep(name, data)
      run.names.add(name)
    }
  } catch (err) {
    console.error(`Could not keep a reply: ${err instanceof Error ? err.message : err}`)
  }
}

export function dropRun(run: Run): void {
  for (const name of run.names) shelf()?.drop(name)
}
