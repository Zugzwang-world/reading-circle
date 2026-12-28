// Runs inside the real app, before the app itself. It keeps the guided visit apart from the reader's own reading,
// answers the app with replies Sarvam really gave (recorded.json says when), and moves a needle that taps, types and
// scrolls the app's own screens. The moment a person touches the screen it lets go.
import { chapters, type ChapterId, type In, type Out } from './chapters'
import recorded from './recorded.json'
import { LIVE } from '../data/links'
import circle from './circle.json' with { type: 'json' }
import tiger from './tiger.json'
import voiceUrl from './answer.mp3?url&inline'

const ask = new URLSearchParams(location.search), id = ask.get('visit') as ChapterId | null
const chapter = chapters.find((c) => c.id === id)
const post = (m: Out) => parent.postMessage(m, '*')
/** Whether both notes at the mother's line can be carried over with Sarvam's own replies. */
const TWO = circle.notes.slice(2, 4).every((n) => recorded.some((r) => r.path.endsWith('/carry') && (r.body as { text?: string } | null)?.text === n.words))
if (chapter && parent !== window) begin(chapter.id)

function begin(id: ChapterId) {
  const DAY = 86_400_000, now = Date.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches
  // ---- a shelf of its own: what the visit does is never written over the reader's own thread ----
  const at = (stage: string, more = {}) => ({ stage, answers: [] as unknown[], startedAt: now - 60_000, ...more })
  const seen = { v: 1, startedAt: now - 9 * DAY, lastSeenAt: now, lang: 'en-IN', sound: true, textSize: 1, progress: {} as Record<string, unknown>, thoughts: [], bookmarks: [], words: [], finished: {}, notices: [], ownBooks: [], simulatedDays: 0 }
  if (id === 'read') seen.progress = { 'home-coming': { s1: at('read') } }
  if (id === 'say' || id === 'weak') seen.progress = { 'home-coming': { s1: at('say') } }
  if (id === 'theatre') seen.progress = { 'home-coming': { s1: at('see') } }
  if (id === 'child') seen.progress = { 'samira-lunch': { s2: at('read') } }
  if (id === 'leaf') seen.progress = { leaf: { s2: at('say') } }
  if (id === 'verse') seen.progress = { gita: { s2: at('see') } }
  if (id === 'back') { seen.lastSeenAt = now - 3 * DAY; seen.progress = { 'scandal-in-bohemia': { s5: at('read', { lineId: 'p7.l2', startedAt: now - 3 * DAY }) } }; Object.assign(seen, { lastPlace: { bookId: 'scandal-in-bohemia', sectionId: 's5', at: now - 3 * DAY } }) }
  // The sample circle. With Sarvam's own replies for its two notes at the mother's line in recorded.json (/api/carry), both open there
  // and disagree. Until then only the last note opens: it is in English already, so nothing has to be carried over.
  if (id === 'circle') seen.progress = { 'home-coming': { s1: at('see', { doneAt: now - 2 * DAY }), ...(TWO ? { s2: at('read', { startedAt: now }) } : { s2: at('see', { doneAt: now - DAY }), s3: at('read', { startedAt: now }) }) } }
  const box = new Map([['reading-circle:v1', JSON.stringify(seen)]])
  if (id === 'circle') box.set('reading-circle:together:v1', JSON.stringify({ v: 1, name: '', dye: 'teal', sent: [], circles: [], arrived: circle.notes.slice(0, TWO ? 2 : 4).map((n) => ({ ...n, at: now - DAY, openedAt: now - DAY })) }))
  const shelf: Storage = { get length() { return box.size }, clear: () => box.clear(), getItem: (k) => box.get(k) ?? null, key: (i) => [...box.keys()][i] ?? null, removeItem: (k) => void box.delete(k), setItem: (k, v) => void box.set(k, String(v)) }
  try { Object.defineProperty(window, 'localStorage', { value: shelf, configurable: true }) } catch { /* then the app starts fresh, and the visit still works */ }

  // ---- the replies ----
  let mine = true // while the needle is at work; false once a person has taken over
  const real = window.fetch.bind(window)
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
  const find = (path: string, body: Record<string, string> | null) => {
    const url = new URL(path, location.href), q = url.searchParams, name = url.pathname.split('/').pop()
    return recorded.find((r) => {
      const was = new URL(r.path, 'http://x'), b = r.body as Record<string, string> | null
      if (was.pathname.split('/').pop() !== name) return false
      if (name === 'listen') return mine && q.get('book') === was.searchParams.get('book')
      if (!b) return ['book', 'section', 'lang'].every((k) => q.get(k) === was.searchParams.get(k))
      const key = name === 'mark' ? ['book', 'section', 'answer'] : name === 'continue' ? ['book', 'section', 'characterId', 'steer', 'lang'] : name === 'diagram' ? ['book', 'section', 'answer'] : name === 'lean' ? ['book', 'section', 'view'] : name === 'carry' ? ['text', 'to'] : ['book', 'section', 'lineId', 'lang']
      return !!body && key.every((k) => same(String(body[k] ?? ''), String(b[k] ?? '')))
    })
  }
  const LEAF = { question: 'Where does the oxygen a plant gives off come from?', expected: 'From water.', lineIds: ['p2.l3'], trace: [{ product: 'This app', model: 'none', did: 'Used a question written ahead of time', ms: 0, input: 'Two stages that need each other', output: 'Where does the oxygen a plant gives off come from?' }] }
  const json = (o: unknown) => new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } })
  window.fetch = async (what, init) => {
    const path = typeof what === 'string' ? what : what instanceof URL ? what.href : what.url
    if (!/\/api\//.test(path)) return real(what, init)
    if (mine && /\/awake/.test(path)) return json({ awake: true }) // the app asks first whether Sarvam can answer; here its recorded replies do
    let body = null; try { body = typeof init?.body === 'string' ? JSON.parse(init.body) : null } catch { /* sound */ }
    if (/\/question\?/.test(path) && /book=leaf&section=s2/.test(path)) { await nap(350); return json(LEAF) }
    if (/\/host-ready/.test(path)) return new Response('{}', { status: 404, headers: { 'Content-Type': 'application/json' } }) // no talk here: the app shows how the host would begin
    // Bulbul's own recordings of one page lie beside the app
    const line = /\/speak\?/.test(path) && /book=samira-lunch&section=s2/.test(path) && /lang=en-IN/.test(path) && /line=(p4\.l1|p5\.l1|p5\.l2)/.exec(path)?.[1]
    if (line) { if (line === 'p4.l1') post({ rc: 1, is: 'model', recorded: '', steps: [{ product: 'Bulbul', model: 'bulbul:v4-flash', did: 'Read the line aloud', ms: 0 }] }); return real(`./voice/samira-${line}.mp3`) }
    const r = find(path, body)
    if (!r) return real(what, init)
    const from = performance.now(), work = r.reply.trace as { product: string; model: string; did: string; ms: number }[]
    while (performance.now() - from < r.seconds * 1000 + 20) await nap(30) // as long as it took then
    post({ rc: 1, is: 'model', recorded: r.at, steps: work.map(({ product, model, did, ms }) => ({ product, model, did, ms })) })
    return json(r.reply)
  }

  // ---- a microphone that hears one recorded answer. A person who takes over gets their own back. ----
  const LOUD = [3, 11, 75, 62, 36, 77, 17, 28, 100, 71, 54, 18, 15, 69, 55, 35, 40, 69, 58, 57, 72, 64, 66, 60, 51, 41, 45, 30, 13, 19, 73, 44, 37, 7, 34, 54, 28, 9, 15, 72, 51, 60, 52, 3, 36, 69, 73, 72, 47, 37, 64, 46, 56, 53, 47, 29, 64, 56, 26, 32, 44, 29, 13, 48, 28, 12, 1]
  let speaks = 0, sound = true
  const voice = new Audio(voiceUrl); voice.preload = 'auto'
  const own = { get: navigator.mediaDevices?.getUserMedia, rec: window.MediaRecorder, node: window.AudioWorkletNode, src: window.AudioContext?.prototype.createMediaStreamSource, data: window.AnalyserNode?.prototype.getByteTimeDomainData }
  class Tape extends EventTarget {
    static isTypeSupported = () => true
    state = 'inactive'; mimeType = 'audio/webm'; ondataavailable: ((e: { data: Blob }) => void) | null = null; onstop: (() => void) | null = null
    start() { this.state = 'recording'; speaks = performance.now() + 350; setTimeout(() => { if (sound && mine) voice.play().catch(() => {}) }, 350) }
    stop() { this.state = 'inactive'; speaks = 0; this.ondataavailable?.({ data: new Blob(['a recorded answer'], { type: this.mimeType }) }); this.onstop?.() }
  }
  const lend = () => {
    if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: {}, configurable: true })
    navigator.mediaDevices.getUserMedia = async () => ({ getTracks: () => [{ stop() {}, addEventListener() {} }] }) as unknown as MediaStream
    window.MediaRecorder = Tape as unknown as typeof MediaRecorder
    ;(window as { AudioWorkletNode?: unknown }).AudioWorkletNode = undefined
    if (window.AudioContext) AudioContext.prototype.createMediaStreamSource = () => ({ connect() {}, disconnect() {} }) as unknown as MediaStreamAudioSourceNode
    if (window.AnalyserNode) AnalyserNode.prototype.getByteTimeDomainData = (into) => { const v = speaks ? (LOUD[Math.floor((performance.now() - speaks) / 50)] ?? 0) / 100 : 0; for (let i = 0; i < into.length; i++) into[i] = 128 + (i % 2 ? 1 : -1) * v * 26 }
  }
  const giveBack = () => {
    if (own.get) navigator.mediaDevices.getUserMedia = own.get.bind(navigator.mediaDevices)
    window.MediaRecorder = own.rec; window.AudioWorkletNode = own.node
    if (window.AudioContext) AudioContext.prototype.createMediaStreamSource = own.src
    if (window.AnalyserNode) AnalyserNode.prototype.getByteTimeDomainData = own.data
  }
  lend()
  const play0 = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function () { if (mine) this.muted = !sound; return play0.call(this) }
  // a pretended finger has no pointer to hold on to
  const grab = Element.prototype.setPointerCapture
  Element.prototype.setPointerCapture = function (n) { try { grab.call(this, n) } catch { /* fine */ } }

  // ---- links that work anywhere ----
  // A note's link begins with this window's own address, which nobody else can open. The app's real home is put in its place.
  const HERE = location.origin + location.pathname, home = (s: string) => s.split(HERE).join(LIVE)
  setInterval(() => { for (const f of document.querySelectorAll<HTMLInputElement>('.SendIt-link')) if (f.value.startsWith(HERE)) f.value = home(f.value) }, 60)
  addEventListener('click', (e) => { const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="whatsapp:"]'); if (a) a.href = `whatsapp://send?text=${encodeURIComponent(home(decodeURIComponent(a.href.split('text=')[1])))}` }, { capture: true })
  try { const write = navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText = (s) => write(home(s)) } catch { /* no clipboard here */ }
  try { const send = navigator.share?.bind(navigator); if (send) navigator.share = (d) => send(d?.url ? { ...d, url: home(d.url) } : d) } catch { /* no sharing here */ }

  // ---- time that can be held ----
  let going = false, run = 0
  function nap(ms: number) { return new Promise<void>((r) => setTimeout(r, ms)) }
  class Stopped extends Error {}
  const wait = async (ms: number, n: number) => { let left = ms, was = performance.now(); while (left > 0 || !going) { if (n !== run) throw new Stopped(); await nap(16); const t = performance.now(); if (going) left -= t - was; was = t } }

  // ---- the needle ----
  let box$: HTMLElement | null = null
  const spot = { x: innerWidth * 0.8, y: innerHeight * 0.8 }
  const needle = () => {
    if (box$) return box$
    const root = document.createElement('div'); root.setAttribute('aria-hidden', 'true'); root.setAttribute('popover', 'manual')
    root.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;overflow:hidden;pointer-events:none;z-index:2147483647;opacity:0;transition:opacity .3s'
    root.innerHTML = `<svg style="position:absolute;left:0;top:0;width:64px;height:92px;overflow:visible;filter:drop-shadow(0 4px 5px rgb(4 5 24/.45))" viewBox="0 0 64 92"><path class="t" d="" fill="none" stroke="#f2b01e" stroke-width="4" stroke-linecap="round"/><g class="n"><path d="M0 0C5 9 28 41 37 55C41 61 36 66 31 61C20 48 3 10 0 0Z" fill="#fbf7ea" stroke="#3a3f63" stroke-width="1.6" stroke-linejoin="round"/><path d="M27 48L33 57" stroke="#3a3f63" stroke-width="3.4" stroke-linecap="round"/></g></svg><svg class="r" style="position:absolute;width:76px;height:76px;margin:-38px 0 0 -38px;opacity:0" viewBox="0 0 76 76"><circle cx="38" cy="38" r="29" fill="rgb(242 176 30/.16)" stroke="#f2b01e" stroke-width="5" stroke-dasharray="10 6" stroke-linecap="round"/></svg>`
    document.body.append(root); return (box$ = root)
  }
  const place = () => {
    const root = needle(), svg = root.firstElementChild as SVGElement
    svg.style.transform = `translate(${spot.x}px, ${spot.y}px)`
    // the thread hangs from its eye and trails behind the way it goes
    const lag = trail, k = 16
    root.querySelector('.t')!.setAttribute('d', `M31 55C${40 + lag.x * 0.3} ${64 + lag.y * 0.3} ${36 + lag.x * 0.8} ${84 + lag.y * 0.6} ${50 + lag.x + k} ${98 + lag.y}`)
  }
  const trail = { x: 0, y: 0 }
  const show = (on: boolean) => { const r = needle(); try { if (on) { r.hidePopover?.(); r.showPopover?.() } } catch { /* it still lies on top of everything but a dialog */ } r.style.opacity = on ? '1' : '0'; place() }
  const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2)
  const goto = async (x: number, y: number, n: number, ms?: number) => {
    const from = { ...spot }, far = Math.hypot(x - from.x, y - from.y), T = still ? 1 : ms ?? Math.min(900, 260 + far * 1.15)
    let t = 0, was = performance.now()
    while (t < T) {
      await new Promise<void>((r) => requestAnimationFrame(() => r())); if (n !== run) throw new Stopped()
      const now = performance.now(); if (going) t += now - was; was = now
      const u = ease(Math.min(1, t / T)), px = spot.x, py = spot.y
      spot.x = from.x + (x - from.x) * u; spot.y = from.y + (y - from.y) * u - Math.sin(u * Math.PI) * Math.min(26, far * 0.09)
      trail.x += ((px - spot.x) * 1.6 - trail.x) * 0.25; trail.y += ((py - spot.y) * 1.6 - trail.y) * 0.25
      place()
    }
  }
  const settleThread = () => { const f = () => { trail.x *= 0.86; trail.y *= 0.86; place(); if (Math.hypot(trail.x, trail.y) > 0.4) requestAnimationFrame(f) }; requestAnimationFrame(f) }
  const prick = () => {
    const root = needle(), ring = root.querySelector<SVGElement>('.r')!, n = root.querySelector<SVGGElement>('.n')!
    ring.style.left = `${spot.x}px`; ring.style.top = `${spot.y}px`
    if (still) return
    ring.animate([{ opacity: 0, transform: 'scale(1.5) rotate(0deg)' }, { opacity: 1, transform: 'scale(.72) rotate(40deg)', offset: 0.4 }, { opacity: 0, transform: 'scale(1.05) rotate(70deg)' }], { duration: 620, easing: 'ease-out' })
    n.animate([{ transform: 'none' }, { transform: 'translate(-3px,-5px) scale(.9)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' })
  }

  // ---- what it can do ----
  type Want = string | (() => Element | null | undefined)
  const visible = (e: Element) => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && getComputedStyle(e).visibility !== 'hidden' }
  /** 'button: words' is a button that says those words; anything else is a selector. */
  const look = (w: Want): HTMLElement | null => {
    if (typeof w === 'function') return w() as HTMLElement | null
    const said = /^button: (.*)$/.exec(w)?.[1]
    return ([...document.querySelectorAll<HTMLElement>(said ? 'button, a[href], [role=button]' : w)].filter((e) => !box$?.contains(e) && visible(e) && (!said || (e.innerText || e.getAttribute('aria-label') || '').trim().toLowerCase().startsWith(said.toLowerCase())))[0]) ?? null
  }
  const h = (n: number) => {
    const until = async (w: Want, most = 12_000) => { let left = most; for (;;) { const e = look(w); if (e) return e; if ((left -= 60) < 0) throw new Error(`could not find ${String(w)}`); await wait(60, n) } }
    const rest = (ms: number) => wait(ms, n)
    const into = async (e: HTMLElement) => {
      const b = e.getBoundingClientRect(), low = innerHeight - (e.closest('.Opening-box') ? 20 : 90), high = 96 // an open note already stands where it should
      if (b.top >= high && b.bottom <= low) return
      await slide(b.height > low - high ? b.top - high : b.top + b.height / 2 - innerHeight * 0.52)
    }
    const slide = async (by: number, ms = 0) => {
      const from = scrollY, to = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, from + by)), T = still ? 1 : ms || Math.min(1500, 420 + Math.abs(to - from) * 0.8)
      let t = 0, was = performance.now()
      while (t < T) { await new Promise<void>((r) => requestAnimationFrame(() => r())); if (n !== run) throw new Stopped(); const now = performance.now(); if (going) t += now - was; was = now; scrollTo({ top: from + (to - from) * ease(Math.min(1, t / T)), behavior: 'instant' }) }
    }
    /** Brings something to a height on the screen, slowly enough to follow. */
    const level = async (w: Want, y: number) => { const e = await until(w); await slide(e.getBoundingClientRect().top - y, 1300) }
    const reach = async (w: Want, dx = 0.5, dy = 0.5) => {
      let e = await until(w); await into(e); e = look(w) ?? e
      const b = e.getBoundingClientRect(); await goto(b.left + b.width * dx, b.top + b.height * dy, n)
      const c = e.getBoundingClientRect(); if (Math.hypot(c.left - b.left, c.top - b.top) > 6) await goto(c.left + c.width * dx, c.top + c.height * dy, n, 180)
      settleThread(); return e
    }
    const tap = async (w: Want, dx?: number, dy?: number) => { const e = await reach(w, dx, dy); await rest(120); prick(); await rest(140); e.click(); return e }
    const type = async (w: Want, text: string, each = 34) => {
      const e = (await until(w)) as HTMLTextAreaElement, set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!
      for (let i = 1; i <= text.length; i++) { set.call(e, text.slice(0, i)); e.dispatchEvent(new Event('input', { bubbles: true })); await rest(each + (text[i - 1] === ' ' ? 30 : 0)) }
    }
    const drag = async (w: Want, by: [number, number], ms = 900) => {
      const e = await reach(w), o = { ...spot }, ev = (t: string) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', isPrimary: true, button: t === 'pointermove' ? -1 : 0, buttons: 1, clientX: spot.x, clientY: spot.y }))
      prick(); ev('pointerdown'); let t = 0, was = performance.now()
      while (t < ms) { await new Promise<void>((r) => requestAnimationFrame(() => r())); if (n !== run) { ev('pointercancel'); throw new Stopped() } const now = performance.now(); if (going) t += now - was; was = now; const u = ease(Math.min(1, t / ms)); spot.x = o.x + by[0] * u; spot.y = o.y + by[1] * u; place(); ev('pointermove') }
      ev('pointerup')
    }
    /** Draws on the child's cloth, one stroke after another, with the needle at the end of the line. */
    const sew = async (e: HTMLElement, path: number[][], per: number) => {
      const b = e.getBoundingClientRect(), to = (p: number[]) => ({ clientX: b.left + p[0] * b.width, clientY: b.top + p[1] * b.width })
      const ev = (t: string, p: number[]) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 78, pointerType: 'touch', isPrimary: true, button: t === 'pointermove' ? -1 : 0, buttons: 1, ...to(p) }))
      ev('pointerdown', path[0]); let i = 0, was = performance.now()
      while (i < path.length - 1) {
        await new Promise<void>((r) => requestAnimationFrame(() => r())); if (n !== run) { ev('pointerup', path[Math.floor(i)]); throw new Stopped() }
        const now = performance.now(), upTo = going ? Math.min(path.length - 1, i + ((now - was) / 1000) * per) : i; was = now
        for (let k = Math.floor(i) + 1; k <= Math.floor(upTo); k++) ev('pointermove', path[k])
        i = upTo; const p = to(path[Math.floor(i)]), x = spot.x, y = spot.y; spot.x = p.clientX; spot.y = p.clientY
        trail.x += ((x - spot.x) * 2 - trail.x) * 0.3; trail.y += ((y - spot.y) * 2 - trail.y) * 0.3; place()
      }
      ev('pointerup', path[path.length - 1])
    }
    const tell = (text: string) => post({ rc: 1, is: 'tell', text })
    return { sew, until, rest, tap, reach, level, type, drag, slide, tell, away: () => goto(innerWidth * 0.86, innerHeight * 0.9, n) }
  }
  type Hand = ReturnType<typeof h>

  const visits: Record<ChapterId, (o: Hand) => Promise<void>> = {
    shelf: async (o) => {
      await o.until('.strand-books a'); await o.rest(1500)
      for (const by of [-170, -170]) { await o.drag('.strand', [by, 0], 620); await o.rest(520); await o.reach('.strand', 0.72, 0.6) }
      o.tell('Each kind of book ends its pages differently. This one is a story by Tagore.')
      await o.tap(() => document.querySelector('.strand-books a[href*="home-coming"]')); await o.rest(1300)
      await o.tap('button: open this book'); await o.away(); await o.rest(1500)
      await o.tap('.door[data-open] .door-go button'); await o.away(); await o.rest(1200)
    },
    read: async (o) => {
      await o.until('.read-text'); await o.rest(1300); await o.slide(190); await o.rest(700)
      await o.slide(-190); await o.tap('.kit-language-button'); await o.rest(650)
      o.tell('One line in eleven languages. Sarvam Translate carried it over, and Bulbul says it.')
      post({ rc: 1, is: 'model', recorded: '2026-12-25', steps: [{ product: 'Sarvam Translate', model: 'sarvam-translate:v1', did: 'Carried one line into ten languages', ms: 0 }, { product: 'Bulbul', model: 'bulbul:v4-flash', did: 'Said it in all eleven', ms: 0 }] })
      for (const [name, long] of [['Tamil', 2300], ['Bengali', 2000]] as const) { await o.tap(`.eleven-thread button[aria-label="Hear it in ${name}"]`); await o.rest(long) }
      await o.tap('button: हिन्दी'); o.tell('Sarvam Translate carries the page over. Prism compares every line with the original.')
      await o.until('.read-text[lang="hi-IN"]', 9000); await o.rest(1500); await o.slide(260, 1500); await o.rest(900)
      o.tell('Tap any line and it turns back to the original.')
      await o.tap('[data-line="p2.l1"]', 0.4, 0.3); await o.rest(300); await o.away(); await o.rest(2600)
    },
    say: async (o) => {
      await o.until('.Say-asking h1'); o.tell('Sarvam 105B wrote this question. Prism checked that the page can answer it.'); await o.rest(3000)
      await o.tap('.VoiceBox-mic'); o.tell('Hindi and English in one breath. Saaras writes it down and gets the names right.')
      await o.rest(4300); await o.tap('.VoiceBox-mic')
      await o.until('.VoiceBox textarea'); await o.rest(1500)
      await o.tap('button: check it with the book'); o.tell('Prism compares it with the page, and the thread ties itself round the line that proves it.')
      await o.until('.Say-verdict'); await o.rest(900); await o.away(); await o.rest(4200)
    },
    weak: async (o) => {
      await o.until('.Say-asking h1'); await o.rest(500); await o.tap('button: type instead'); await o.rest(250)
      await o.type('.VoiceBox textarea', 'bas masti ke liye', 60); await o.rest(400)
      await o.tap('button: check it with the book')
      await o.until('.Say-verdict'); o.tell('Prism was less than 60% sure. So the app says it isn’t sure, and shows you the line.'); await o.rest(500); await o.away(); await o.rest(3600)
      o.tell('Turn the cloth over and see each step, with its numbers.')
      await o.tap('.trace-tab'); await o.away(); await o.rest(5200)
    },
    theatre: async (o) => {
      await o.until('.novel-pulls button'); await o.rest(1500); o.tell('Pull a string to take a side.')
      await o.tap(() => [...document.querySelectorAll('.novel-pulls button')].find((b) => /Makhan/.test(b.textContent + (b.getAttribute('aria-label') ?? '')))); await o.rest(1300)
      await o.tap('button: type instead').catch((e) => { if (e instanceof Stopped) throw e })
      await o.type('.VoiceBox textarea', 'He only wanted to sit there.', 38); await o.rest(300); await o.tap('button: that is my side')
      await o.until('.novel-steers button'); await o.rest(1200); o.tell('Now say what happens next.')
      await o.tap('button: a stranger steps off a boat'); o.tell('Sarvam 105B writes a page from there. Two were thrown away for running too long.')
      await o.until('.novel-written', 14_000); o.tell('Shadow puppets act it out. It is marked as yours and Sarvam’s, never Tagore’s.'); await o.away(); await o.rest(9500)
    },
    child: async (o) => {
      await o.until('.read-text'); await o.rest(900); await o.tap('[data-line="p4.l1"]', 0.4, 0.25); await o.rest(500)
      await o.tap('button: listen from here'); await o.rest(200); await o.away(); await o.rest(4700)
      // The section's own button at the foot of the page: it stops the voice and moves on. Clicked where it is, so the page does not have to run past.
      ;(await o.until(() => document.querySelector('.read-end-next'))).click(); await o.rest(80)
      if (!location.hash.includes('stage=see')) location.hash = '#/read/samira-lunch/s2?stage=see'
      const cloth = await o.until('.children-drawing'); await o.rest(900); o.tell('Then the child draws what they heard, in thread.')
      for (const s of tiger as { dye?: string; thread?: string; stamp?: string; path?: number[][] }[]) {
        for (const name of [s.dye, s.thread]) if (name) { document.querySelector<HTMLElement>(`button[aria-label="${name}"]`)?.click(); await o.rest(50) }
        if (s.path) await o.sew(cloth, s.path, 95)
      }
      await o.rest(250); await o.tap('button: it is finished'); o.tell('It gets up and walks. Nothing about the child is stored or sent, and the microphone stays off.'); await o.away(); await o.rest(9500)
    },
    leaf: async (o) => {
      await o.until('.Say-asking h1'); await o.rest(900); await o.tap('button: type instead'); await o.rest(200)
      await o.type('.VoiceBox textarea', 'From carbon dioxide. Plants breathe it in and turn it into oxygen.', 24); await o.rest(300)
      await o.tap('button: check it with the book'); await o.until('.Say-verdict'); await o.rest(1900)
      await o.tap(() => [...document.querySelectorAll<HTMLElement>('.Say-verdict button')].at(-1)); o.tell('Out of eight facts taken from the page, Prism picks the one that clears this up.')
      await o.until('.textbook-go button', 14_000); await o.away(); await o.rest(3900)
      await o.tap('button: now run it yourself'); o.tell('Then you run it yourself: no water, no oxygen.'); await o.rest(2400); await o.tap('button: let the water in'); await o.away(); await o.rest(4800)
    },
    verse: async (o) => {
      await o.until('.VoiceBox', 12_000); await o.rest(1200); await o.tap('button: type instead'); await o.rest(200)
      await o.type('.VoiceBox textarea', 'My exams. I can study every day, but the marks are not in my hands.', 26); await o.rest(300)
      await o.tap('button: this is how i read it'); o.tell('The words you leaned on grow heavy. It is your reading, not a mark.')
      await o.until(() => (document.querySelector('.scripture')?.getAttribute('data-step') === 'yours' ? document.querySelector('.scripture') : null)); await o.away(); await o.rest(3900)
      await o.tap(() => document.querySelector('.scripture-side button')); o.tell('Now other readers, across the centuries. The app never says who is right.'); await o.rest(400); await o.away(); await o.rest(7500)
    },
    circle: async (o) => {
      const opened = () => document.querySelector('.Opening-foot button'), back = () => look('button: sample reader a left you a note')
      const second = () => [...document.querySelectorAll('.Opening-box')].find((e) => /reader A/i.test(e.textContent ?? ''))
      await o.until('.CircleArrives .Arrive-go'); await o.rest(1900); await o.reach('.NoteList'); await o.rest(200); await o.slide(260, 900)
      o.tell(`Each note is tied to one line. ${TWO ? 'These stay' : 'This one stays'} folded until you have read that far.`); await o.reach(() => document.querySelector('.NoteList li[data-how="shut"]')); await o.rest(1900)
      await o.slide(-900, 800); await o.tap('.Arrive-go'); await o.until('.read-text'); await o.rest(900)
      await o.reach(TWO ? '[data-line="p8.l1"]' : '[data-line="p2.l4"]', 0.5, 0.4); await o.away(); await o.until('.Opening-box', 9000)
      if (TWO) {
        o.tell('You reached the line, so the first one opens. It was written in Tamil.'); await o.until(opened); await o.rest(6800); await o.tap('button: fold it and read on'); await o.away()
        await o.until(() => second() ?? back(), 14_000); if (back()) { await o.tap(back); await o.away(); await o.until(second, 9000) }
        o.tell('Another reader, in Hindi, saw the same line the other way.'); await o.until(opened); await o.rest(6800)
      } else { o.tell('You reached the line, so it opens. Nobody’s thought runs ahead of you.'); await o.until(opened); await o.rest(5400) }
      await o.tap('button: answer')
      await o.until('.Leave textarea'); show(true); await o.reach('.Leave textarea', 0.7, 0.8); await o.type('.Leave textarea', TWO ? 'She could have asked him why.' : 'Maybe she hoped he would look sad.', 34); await o.rest(400)
      await o.tap('button: fold it and tie it in'); o.tell('Your answer waits at the same line for them. It travels inside the link, so no server keeps it.'); await o.until('.Leave-tied'); await o.away(); await o.rest(3400)
    },
    host: async (o) => {
      await o.until('.strand-books a'); await o.rest(1200); await o.tap('a[href="#/host"]', 0.4); o.tell('Two sample readers at one line, one in Tamil and one in Hindi. They do not agree.')
      await o.until('.Seen-line'); await o.away(); await o.rest(1500); await o.level('.Seen-heading', 84); await o.rest(1200); await o.reach('.Seen-loop svg', 0.5, 0.75); await o.rest(4300)
      o.tell('Sarvam Cowork read the notes and prepared this opening. It quotes both readers and takes no side.')
      await o.away(); await o.level('.Host-begin', 330); await o.rest(3600); await o.reach('.Host-begin-ask', 0.84, 0.3); await o.rest(4600)
    },
    back: async (o) => {
      await o.until('.return-handle'); await o.rest(1500); o.tell('Your thread went slack. Pull it straight.')
      await o.drag('.return-handle', [0, 250], 1000); o.tell('The story so far, up to your line. Prism throws out a recap that gives anything away.')
      await o.until('.return-go button'); await o.away(); await o.rest(4600); await o.tap('button: pick up the thread'); await o.away(); await o.rest(2200)
    },
  }

  async function play() {
    const n = ++run; going = true; show(true)
    try { await visits[id](h(n)); if (n === run) post({ rc: 1, is: 'done' }) }
    catch (e) { if (!(e instanceof Stopped) && n === run) { show(false); post({ rc: 1, is: 'lost', why: e instanceof Error ? e.message : String(e) }) } }
  }
  addEventListener('message', (e: MessageEvent<In>) => {
    if (e.source !== parent || e.data?.rc !== 1) return
    const d = e.data; if (d.do === 'hello') up()
    if (d.do === 'play') { if (run && mine) { going = true; voice.currentTime && voice.play().catch(() => {}) } else if (mine) void play() }
    if (d.do === 'pause') { going = false; voice.pause() }
    if (d.do === 'stop') { run++; going = false; voice.pause(); show(false) }
    if (d.do === 'sound') { sound = !!d.on; voice.muted = !d.on; try { const s = JSON.parse(shelf.getItem('reading-circle:v1')!); s.sound = !!d.on; const v = JSON.stringify(s); shelf.setItem('reading-circle:v1', v); dispatchEvent(new StorageEvent('storage', { key: 'reading-circle:v1', newValue: v })) } catch { /* no matter */ } }
  })
  // A person's own touch: only that is trusted. The needle's never are.
  const took = (e: Event) => { if (!e.isTrusted || !mine) return; mine = false; run++; going = false; voice.pause(); show(false); giveBack(); post({ rc: 1, is: 'took' }) }
  for (const t of ['pointerdown', 'touchstart']) addEventListener(t, took, { capture: true, passive: true })
  // The keys that drive the visit still drive it when the app has the focus. Typing anything else is taking over.
  addEventListener('keydown', (e) => { if (!e.isTrusted || !mine || e.metaKey || e.ctrlKey || e.altKey) return; if ([' ', 'ArrowRight', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); post({ rc: 1, is: 'key', key: e.key }) } else if (e.key.length === 1 || e.key === 'Enter') took(e) }, { capture: true })
  // The needle's work never takes the focus from the page around the phone, or opens a phone's keyboard.
  const focus = HTMLElement.prototype.focus
  HTMLElement.prototype.focus = function (o) { if (!mine) focus.call(this, o) }
  let told = 0
  const up = () => { clearTimeout(told); if ((document.querySelector<HTMLElement>('#root')?.innerText.trim().length ?? 0) > 30) post({ rc: 1, is: 'ready' }); else told = window.setTimeout(up, 60) }
  addEventListener('DOMContentLoaded', up)
}
