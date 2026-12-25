// Runs the functions in api/ inside `npm run dev`, so the whole app works locally with one command and one key.
// On Vercel this file is not used: Vercel runs the same functions itself.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { IncomingMessage } from 'node:http'
import type { Plugin } from 'vite'

// SARVAM_API_KEY from web/.env or the folder above. It stays in this server process and never reaches the browser.
function loadKey(root: string) {
  if (process.env.SARVAM_API_KEY) return
  for (const file of [resolve(root, '.env'), resolve(root, '../.env')]) {
    if (!existsSync(file)) continue
    const line = readFileSync(file, 'utf8').split('\n').find((l) => l.startsWith('SARVAM_API_KEY='))
    if (line) { process.env.SARVAM_API_KEY = line.slice(15).trim().replace(/^["']|["']$/g, ''); return }
  }
}
const readBody = (req: IncomingMessage) =>
  new Promise<Buffer>((done, fail) => {
    const parts: Buffer[] = []
    req.on('data', (c) => parts.push(c)).on('end', () => done(Buffer.concat(parts))).on('error', fail)
  })

export function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      loadKey(server.config.root)
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const name = /^\/api\/([a-z-]+)$/.exec(url.pathname)?.[1]
        if (!name) return next()
        const file = resolve(server.config.root, `api/${name}.ts`)
        if (!existsSync(file)) { res.statusCode = 404; return res.end('{"error":"No such function"}') }
        try {
          const mod = await server.ssrLoadModule(file)
          const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : new Uint8Array(await readBody(req))
          const reply: Response = await mod.default.fetch(new Request(url, { method: req.method, headers: req.headers as Record<string, string>, body }))
          res.statusCode = reply.status
          reply.headers.forEach((v, k) => res.setHeader(k, v))
          res.end(Buffer.from(await reply.arrayBuffer()))
        } catch (err) {
          server.config.logger.error(`api/${name}: ${err instanceof Error ? err.message : err}`)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Something went wrong on the server.' }))
        }
      })
    },
  }
}
