// npm test. Runs every *.test.ts here against a stand-in for Sarvam (stand-in.ts): no key, no network, no cost.
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'

const root = resolve(import.meta.dirname, '..')
// The app's own modules expect a browser's page. This is as much of one as they touch when they are loaded.
const saved = new Map<string, string>()
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v), removeItem: (k: string) => void saved.delete(k) },
  location: { hash: '', search: '', href: 'http://localhost/' },
  addEventListener: () => {},
})
// Never the real ones, whatever this computer has set.
process.env.SARVAM_API_KEY = 'a-stand-in-needs-no-key'
delete process.env.KEPT_REPLIES

const vite = await createServer({
  root, configFile: false, appType: 'custom', logLevel: 'error',
  optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: null },
})
const only = process.argv[2] ?? ''
for (const file of readdirSync(import.meta.dirname).filter((f) => f.endsWith('.test.ts') && f.includes(only)).sort()) await vite.ssrLoadModule(`/tests/${file}`)
// The tests themselves start after this file has run, and the last one lets go of the server.
const { after } = await import('node:test')
after(() => vite.close())
