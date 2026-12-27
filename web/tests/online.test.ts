// Vercel runs the functions with plain Node, which finds "./lines.js" and not "./lines". The app's own tools find both,
// so a missing ending goes unnoticed on this computer, and the function fails only once it is online.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { test } from 'node:test'

const root = resolve(import.meta.dirname, '..')
const code = (file: string) => readFileSync(file, 'utf8').replace(/^\s*\/\/.*$/gm, '')
// What a file asks for while it runs. "import type" is gone by then.
const wants = (file: string) => [...code(file).matchAll(/^(?:import|export)\s+(?!type\b)[^'"]*?from\s+'(\.[^']+)'|^import\s+'(\.[^']+)'|\bimport\('(\.[^']+)'\)/gm)].map((m) => m[1] ?? m[2] ?? m[3])

test('every file a function needs is asked for the way Vercel finds it', () => {
  const seen = new Set<string>(), wrong: string[] = []
  const visit = (file: string) => {
    if (seen.has(file)) return
    seen.add(file)
    for (const wanted of wants(file)) {
      const there = resolve(dirname(file), wanted.replace(/\.js$/, '.ts'))
      if (wanted.endsWith('.js') && existsSync(there)) visit(there)
      else wrong.push(`${relative(root, file)} asks for ${wanted}`)
    }
  }
  for (const name of readdirSync(resolve(root, 'api'))) visit(resolve(root, 'api', name))
  assert.deepEqual(wrong, [])
  assert.ok(seen.size > 60, `${seen.size} files looked at`)
})
