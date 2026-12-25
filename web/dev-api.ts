// Runs the functions in api/ inside `npm run dev` and `npm start`, so the whole app works locally with one command and one key.
// On Vercel this file is not used: Vercel runs the same functions itself.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { IncomingMessage, Server } from 'node:http'
import type { Duplex } from 'node:stream'
import { createServer } from 'vite'
import type { Connect, Logger, Plugin } from 'vite'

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

type Load = (file: string) => Promise<Record<string, any>>

const runApi = (root: string, logger: Logger, load: Load): Connect.NextHandleFunction => async (req, res, next) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const name = /^\/api\/([a-z-]+)$/.exec(url.pathname)?.[1]
  if (!name) return next()
  const file = resolve(root, `api/${name}.ts`)
  if (!existsSync(file)) { res.statusCode = 404; res.end('{"error":"No such function"}'); return }
  try {
    const mod = await load(file)
    // live is a server of its own, for its socket. A plain request to it is answered by that server.
    if (!mod.default.fetch) return void mod.default.emit('request', req, res)
    const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : new Uint8Array(await readBody(req))
    const reply: Response = await mod.default.fetch(new Request(url, { method: req.method, headers: req.headers as Record<string, string>, body }))
    res.statusCode = reply.status
    reply.headers.forEach((v, k) => res.setHeader(k, v))
    res.end(Buffer.from(await reply.arrayBuffer()))
  } catch (err) {
    logger.error(`api/${name}: ${err instanceof Error ? err.message : err}`)
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: 'Something went wrong on the server.' }))
  }
}

// api/live.ts takes a WebSocket, so upgrade requests for it are handed to the server it exports.
// Every other upgrade, such as Vite's own for hot reload, is left alone.
function takeSockets(httpServer: Server, root: string, logger: Logger, load: Load) {
  httpServer.on('upgrade', async (req: IncomingMessage, socket: Duplex, head: Buffer) => {
    if (new URL(req.url ?? '/', 'http://localhost').pathname !== '/api/live') return
    socket.on('error', () => socket.destroy())
    try {
      const mod = await load(resolve(root, 'api/live.ts'))
      mod.default.emit('upgrade', req, socket, head)
    } catch (err) {
      logger.error(`api/live: ${err instanceof Error ? err.message : err}`)
      socket.destroy()
    }
  })
}

export function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      loadKey(server.config.root)
      const load: Load = (file) => server.ssrLoadModule(file)
      server.middlewares.use(runApi(server.config.root, server.config.logger, load))
      if (server.httpServer) takeSockets(server.httpServer as Server, server.config.root, server.config.logger, load)
    },
    // The built page has no module loader of its own, so a small one is started just for the functions.
    async configurePreviewServer({ config, middlewares, httpServer }) {
      loadKey(config.root)
      const loader = await createServer({ root: config.root, configFile: false, appType: 'custom', cacheDir: 'node_modules/.vite-functions', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } })
      const load: Load = (file) => loader.ssrLoadModule(file)
      middlewares.use(runApi(config.root, config.logger, load))
      takeSockets(httpServer as Server, config.root, config.logger, load)
    },
  }
}
