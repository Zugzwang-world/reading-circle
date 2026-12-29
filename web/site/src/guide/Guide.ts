// The guide's voice: one line after another, with its subtitles. One player for all of them, woken by the visitor's own tap,
// because a phone lets only such a player make a sound. Where there is no sound, the subtitles keep the same time.
import spoken from './spoken.json'

export interface Line { seconds: number; /** when each subtitle starts, in seconds */ cues: [number, string][]; /** the sound, if it is not one of the guide's own */ src?: string }
const own = spoken as unknown as Record<string, Line>
const files = import.meta.glob<string>('./spoken/*.mp3', { eager: true, query: '?url', import: 'default' })
const src = (id: string) => files[`./spoken/${id}.mp3`]
export const has = (id: string) => id in own

interface Now { line: Line; cue: number; t: number; heard: boolean }

export class Guide {
  private player = new Audio()
  private kept = new Map<string, Promise<string>>()
  private waiting: { line: Line; url: string }[] = []
  private now: Now | null = null
  private held = false
  private was = 0
  private ticking = 0
  private woken = false
  private round = 0
  private free: (() => void)[] = []
  /** @param show puts a subtitle on the page */
  constructor(private show: (text: string) => void) { this.player.preload = 'auto' }

  /** To be called inside the visitor's tap: from then on the player may be heard. */
  wake() {
    if (this.woken || this.now) return
    this.woken = true
    this.player.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAA'
    this.player.play().catch(() => { this.woken = false })
  }
  /** Fetches a line before it is needed, so that it starts at once. */
  ready(ids: string[]) { for (const id of ids) if (has(id)) void this.fetch(src(id)) }
  private fetch(url: string) {
    let had = this.kept.get(url)
    if (!had) this.kept.set(url, (had = fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status))))).then((b) => URL.createObjectURL(b))))
    had.catch(() => this.kept.delete(url))
    return had
  }

  /** Says a line once the ones before it are over. */
  say(what: string | Line) {
    const line = typeof what === 'string' ? own[what] : what, url = typeof what === 'string' ? src(what) : what.src
    if (!line || !url) return
    this.waiting.push({ line, url }); void this.fetch(url).catch(() => {})
    if (!this.now) void this.next()
  }
  /** Resolves when nothing is being said. Never, if the guide is cut short before that. */
  over() { return new Promise<void>((done) => { if (this.now) this.free.push(done); else done() }) }
  hold(on: boolean) {
    this.held = on
    if (!this.now?.heard) return
    if (on) this.player.pause(); else this.player.play().catch(() => { if (this.now) this.now.heard = false })
  }
  /** Silent, the subtitles go on. */
  mute(on: boolean) { this.player.muted = on }
  /** Cut short, with everything that was still to come. */
  stop() { this.round++; this.waiting = []; this.free = []; this.now = null; this.held = false; clearInterval(this.ticking); this.player.pause() }

  private async next() {
    const one = this.waiting.shift(), mine = this.round
    if (!one) { this.now = null; for (const f of this.free.splice(0)) f(); return }
    const now: Now = (this.now = { line: one.line, cue: -1, t: 0, heard: false })
    const url = await Promise.race([this.fetch(one.url).catch(() => ''), new Promise<string>((r) => setTimeout(r, 2500, ''))]) // a slow connection must not hold up the tour
    if (mine !== this.round) return
    if (url) {
      this.player.src = url
      try { await this.player.play(); now.heard = true } catch { /* no sound here: the subtitles keep the time */ }
      if (mine !== this.round) return
      if (this.held) this.player.pause()
    }
    this.was = performance.now(); clearInterval(this.ticking); this.ticking = window.setInterval(() => this.tick(), 60)
  }
  private tick() {
    const now = this.now, t = performance.now(), gone = (t - this.was) / 1000; this.was = t
    if (!now || this.held) return
    now.t = now.heard ? Math.max(now.t, this.player.currentTime) : now.t + gone
    let cue = now.cue; while (now.line.cues[cue + 1]?.[0] <= now.t) cue++
    if (cue > now.cue) { now.cue = cue; this.show(now.line.cues[cue][1]) }
    if (now.heard ? this.player.ended : now.t >= now.line.seconds) { clearInterval(this.ticking); setTimeout((r: number) => { if (r === this.round) void this.next() }, 260, this.round) }
  }
}
