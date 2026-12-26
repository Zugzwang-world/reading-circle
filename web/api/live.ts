// GET /api/live?book&section&lang, upgraded to a WebSocket: the reader's words while they are still speaking.
// lib/live.ts does the work. This file is the server that takes the socket, in the shape Vercel asks for
// (vercel.com/docs/functions/websockets, which needs Fluid compute). Locally, dev-api.ts hands requests to it.
import { createServer, type IncomingMessage } from 'node:http'
import { WebSocketServer } from 'ws'
import { asVisitor, mayAsk } from '../lib/limits.js'
import { bridge, MOST_FRAME } from '../lib/live.js'

const server = createServer((_, response) => {
  response.writeHead(426, { 'Content-Type': 'application/json' }).end('{"error":"This address takes a WebSocket."}')
})

// A browser sends no cookie or key here, so another site's page could open this socket and spend our Saaras time.
const fromOurPage = (request: IncomingMessage) => URL.parse(request.headers.origin ?? '')?.host === request.headers.host

const addressOf = (request: IncomingMessage) => String(request.headers['x-real-ip'] ?? '') || undefined

// Refused here, the browser sends the whole recording instead, and is told plainly when Sarvam cannot answer.
new WebSocketServer({
  server,
  maxPayload: MOST_FRAME,
  verifyClient: ({ req }, answer) => {
    if (!fromOurPage(req)) return answer(false, 403)
    asVisitor(addressOf(req), mayAsk).then((yes) => answer(yes, 503), () => answer(false, 503))
  },
}).on('connection', (socket, request) => {
  asVisitor(addressOf(request), () => bridge(socket, new URL(request.url ?? '/', 'http://localhost').searchParams))
})

export default server
