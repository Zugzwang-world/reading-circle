// Replies from Sarvam that are the same for every reader, kept as files, so that a page is paid for once and not once
// for every start of the server. A reply is found again by the exact request that brought it: change a line or an
// instruction and it is asked for anew. Only what runs inside remember() is kept; what a reader says or writes never is.
// KEPT_REPLIES names the folder. dev-api.ts sets it. Without it, as on Vercel, nothing is written or read here.
import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import { rmSync } from 'node:fs'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// One piece of work: the files it used or will write, and how many replies were asked of Sarvam just now.
export type Run = { files: Set<string>; brought: Map<string, unknown>; fresh: number; inside?: Run }
const runs = new AsyncLocalStorage<Run>()

export const newRun = (): Run => ({ files: new Set(), brought: new Map(), fresh: 0, inside: runs.getStore() })
export const within = <T>(run: Run, work: () => Promise<T>): Promise<T> => runs.run(run, work)

const fileOf = (path: string, body: object) => join(process.env.KEPT_REPLIES!, `${createHash('sha256').update(path + JSON.stringify(body)).digest('hex').slice(0, 40)}.json`)

export async function findKept(path: string, body: object): Promise<unknown> {
  const run = runs.getStore()
  if (!run || !process.env.KEPT_REPLIES) return undefined
  const file = fileOf(path, body)
  try {
    const data = JSON.parse(await readFile(file, 'utf8'))
    run.files.add(file)
    return data
  } catch {
    return undefined // not there yet, or not readable: Sarvam is asked
  }
}

export function noteFresh(path: string, body: object | null, data: unknown): void {
  const run = runs.getStore()
  for (let r = run; r; r = r.inside) r.fresh++
  if (run && body && process.env.KEPT_REPLIES) run.brought.set(fileOf(path, body), data)
}

// Written only once the whole piece of work came out well, so a reply that led nowhere is not found again tomorrow.
export async function keepRun(run: Run): Promise<void> {
  if (!run.brought.size) return
  try {
    await mkdir(process.env.KEPT_REPLIES!, { recursive: true })
    for (const [file, data] of run.brought) {
      const half = `${file}.${process.pid}`
      await writeFile(half, JSON.stringify(data))
      await rename(half, file) // two servers may write the same reply; neither may read half of one
      run.files.add(file)
    }
  } catch (err) {
    console.error(`Could not keep a reply: ${err instanceof Error ? err.message : err}`)
  }
}

export function dropRun(run: Run): void {
  for (const file of run.files) rmSync(file, { force: true })
}
