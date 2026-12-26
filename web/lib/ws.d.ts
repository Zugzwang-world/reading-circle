// The parts of the ws package this app uses, so that its types need no second package.
declare module 'ws' {
  import type { IncomingMessage, Server } from 'node:http'

  export default class WebSocket {
    static readonly CONNECTING: 0
    static readonly OPEN: 1
    constructor(url: string, options?: { headers?: Record<string, string>; handshakeTimeout?: number; maxPayload?: number })
    readonly readyState: number
    send(data: string | Uint8Array): void
    close(code?: number): void
    terminate(): void
    on(event: 'message', listener: (data: Buffer, isBinary: boolean) => void): this
    on(event: 'open' | 'close' | 'error', listener: (detail: unknown) => void): this
  }

  export class WebSocketServer {
    constructor(options: { server: Server; maxPayload?: number; verifyClient?: (info: { req: IncomingMessage }, answer: (yes: boolean, status?: number) => void) => void })
    on(event: 'connection', listener: (socket: WebSocket, request: IncomingMessage) => void): this
  }
}
