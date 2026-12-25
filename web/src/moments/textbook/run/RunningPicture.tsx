// The sewn picture with its parts loose: the drawing underneath, one canvas for everything that moves,
// and real controls on top, so a finger, a mouse and a keyboard all do the same things.
import { useEffect, useMemo, useRef } from 'react'
import { say } from '../../../engine/words'
import { play } from '../../../ui/sound'
import { TALL, WIDE, type Point } from '../route'
import { sceneFor } from '../scenes'
import { Patch, oval } from '../Patch'
import { REST, newWorld, step, type World } from './engine'
import { paint, readDyes } from './paint'
import type { Control, Toy } from './toys'

export type Beat = { working: boolean; made: number } // made: pieces of sugar since the reader's last touch
type Sun = Extract<Control, { kind: 'sun' }>
type Props = {
  toy: Toy; on: Record<string, boolean>; still: boolean
  first: string | null // the control to begin with, until they touch it
  onTurn: (id: string, to: boolean) => void
  onBeat: (beat: Beat) => void
}
const place = (p: Point) => ({ left: `${(p.x / WIDE) * 100}%`, top: `${(p.y / TALL) * 100}%` })
const onTrack = (sun: Sun, u: number): Point => {
  const i = u * (sun.track.length - 1), a = sun.track[Math.floor(i)], b = sun.track[Math.ceil(i)], t = i - Math.floor(i)
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}
const shines = (sun: Sun, u: number) => u > sun.up[0] && u < sun.up[1]

export function RunningPicture({ toy, on, still, first, onTurn, onBeat }: Props) {
  const sun = toy.controls.find((c): c is Sun => c.kind === 'sun')!
  const cloth = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), handle = useRef<HTMLDivElement>(null)
  const world = useRef<World | null>(null)
  world.current ??= newWorld(toy.works, on)
  const sunAt = useRef({ now: on.sun ? sun.noon : sun.rest, want: on.sun ? sun.noon : sun.rest })
  const live = useRef({ on, onBeat, since: 0, touchedAt: -9, told: '' })
  live.current.on = on
  live.current.onBeat = onBeat
  const scene = useMemo(() => sceneFor(toy.id.split('/')[0], toy.id.split('/')[1]), [toy])
  const art = useMemo(() => (
    <>
      {toy.sun && <g className="textbook-scene-sun">
        {Array.from({ length: 9 }, (_, i) => <path key={i} d="M40 -4V-20" transform={`rotate(${i * 40 + 6} 40 34)`} className="textbook-scene-ray" />)}
        <Patch d={oval(40, 34, 24, 24)} dye="sun" stitch="dark" />
      </g>}
      {scene.Art && <scene.Art />}
    </>
  ), [scene, toy])

  // The button that opened this is gone, so a keyboard carries on from the part to begin with.
  useEffect(() => { cloth.current?.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true }) }, [])

  // One loop moves everything. Nothing here asks React to draw again unless the words have to change.
  const draw = useRef(() => {})
  useEffect(() => {
    // Held here, because the screen can close while a frame is still on its way.
    const el = cloth.current!, sheet = canvas.current!, grip = handle.current!
    const dyes = readDyes(el), c = sheet.getContext('2d')!
    const disc = el.querySelector<SVGGElement>('.textbook-scene-sun')!
    const wheel = el.querySelector<SVGGElement>('.textbook-scene-wheel')
    const tuber = el.querySelector<SVGGElement>('.textbook-patch--tuber')
    const drawn = disc.querySelector<SVGGElement>('.textbook-patch')!.getBBox() // where the drawing itself puts the sun
    const middle = { x: drawn.x + drawn.width / 2, y: drawn.y + drawn.height / 2 }
    let scale = 1, frame = 0, last = 0
    const size = () => {
      const wide = el.clientWidth, sharp = Math.min(2, devicePixelRatio || 1)
      sheet.width = Math.round(wide * sharp)
      sheet.height = Math.round(wide * sharp * (TALL / WIDE))
      scale = (wide * sharp) / WIDE
      draw.current()
    }
    draw.current = () => {
      const w = world.current!, track = onTrack(sun, sunAt.current.now)
      // It sets out from where the sewn picture had it, so the sun seems to come loose and move by itself.
      const loose = still ? 1 : 1 - (1 - Math.min(1, w.time / 1.1)) ** 3
      const s = { x: middle.x + (track.x - middle.x) * loose, y: middle.y + (track.y - middle.y) * loose }
      disc.style.transform = `translate(${s.x - middle.x}px, ${s.y - middle.y}px)`
      grip.style.transform = `translate(${(s.x / WIDE) * el.clientWidth}px, ${(s.y / WIDE) * el.clientWidth}px)`
      if (wheel) wheel.style.transform = `rotate(${w.turned}deg)`
      if (tuber) tuber.style.transform = `scale(${0.86 + Math.min(14, w.store.starch ?? 0) * 0.02})`
      paint(c, scale, dyes, toy, w, still)
      const l = live.current, made = w.made - l.since, beat = { working: w.time - Math.max(w.lastMade, l.touchedAt) < REST, made: still ? 0 : Math.min(9, made) } // without motion, the words stay on what they just did
      const told = `${beat.working}${beat.made}`
      if (told === l.told) return
      if (beat.made === 1) play('knot')
      else if (l.told.startsWith('true') && !beat.working) play('notyet')
      l.told = told
      l.onBeat(beat)
    }
    const watch = new ResizeObserver(size)
    watch.observe(el)
    if (!still) {
      const tick = (t: number) => {
        const dt = Math.min(0.05, (t - (last || t)) / 1000), a = sunAt.current
        last = t
        a.now += (a.want - a.now) * Math.min(1, dt * 5)
        step(world.current!, toy.works, live.current.on, onTrack(sun, a.now), dt)
        draw.current()
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    return () => { cancelAnimationFrame(frame); watch.disconnect() }
  }, [toy, still, sun])

  // Without motion the same works run out of sight, and the picture shows where things stand afterwards.
  useEffect(() => {
    const { made, time } = world.current!
    live.current.since = made
    if (time > 0) live.current.touchedAt = time // a change gets a moment before anything is called stopped
    live.current.told = ''
    if (!still) return
    sunAt.current.now = sunAt.current.want
    for (let i = 0; i < 14 * 30; i++) step(world.current!, toy.works, on, onTrack(sun, sunAt.current.now), 1 / 30)
    draw.current()
  }, [on, still, toy, sun])

  const turn = (id: string, to: boolean) => { play(to ? 'pluck' : 'tug'); onTurn(id, to) }
  const setSun = (u: number) => {
    sunAt.current.want = Math.min(1, Math.max(0, u))
    if (shines(sun, sunAt.current.want) !== live.current.on.sun) turn('sun', !live.current.on.sun)
    else if (still) { sunAt.current.now = sunAt.current.want; draw.current() }
  }
  const drag = (down: React.PointerEvent<HTMLDivElement>) => {
    const el = down.currentTarget, start = { x: down.clientX, y: down.clientY }
    el.setPointerCapture(down.pointerId)
    let moved = false
    const move = (e: PointerEvent) => {
      if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return
      moved = true
      const box = cloth.current!.getBoundingClientRect()
      const p = { x: ((e.clientX - box.left) / box.width) * WIDE, y: ((e.clientY - box.top) / box.height) * TALL }
      let best = 0, near = Infinity
      sun.track.forEach((q, i) => { const far = Math.hypot(q.x - p.x, q.y - p.y); if (far < near) { near = far; best = i } })
      const u = best / (sun.track.length - 1)
      setSun(u)
    }
    const stop = () => {
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', stop); el.removeEventListener('pointercancel', stop)
      if (!moved) setSun(live.current.on.sun ? sun.rest : sun.noon)
    }
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop)
  }
  const keys = (e: React.KeyboardEvent) => {
    const by = { ArrowRight: 0.08, ArrowUp: 0.08, ArrowLeft: -0.08, ArrowDown: -0.08 }[e.key]
    if (by) setSun(sunAt.current.want + by)
    else if (e.key === 'Enter' || e.key === ' ') setSun(on.sun ? sun.rest : sun.noon)
    else return
    e.preventDefault()
  }

  return (
    <div className="textbook-map run" ref={cloth} data-night={!on.sun || undefined} data-shut={on.stomata === false || undefined} data-still={still || undefined}>
      <svg className="textbook-map-art" viewBox={`0 0 ${WIDE} ${TALL}`} role="img" aria-label={say(scene.alt)} data-still>
        <rect width={WIDE} height={TALL} className="run-day" />
        <g className="run-stars">{stars.map((s) => <circle key={s.x} cx={s.x} cy={s.y} r={s.r} />)}</g>
        {art}
        <rect width={WIDE} height={TALL} className="run-dusk" />
        {toy.controls.map((c) => c.kind === 'tie' && (
          <g key={c.id} transform={`translate(${c.at.x} ${c.at.y}) rotate(${c.turn})`}>
            <g className="run-tie" data-on={!on[c.id] || undefined}>
              <path d="M-11 -7C-4 -2 4 -2 11 -7M-11 0C-4 5 4 5 11 0M-11 7C-4 12 4 12 11 7M11 0C20 -8 24 2 16 6C24 10 26 18 20 22" />
              <circle cx="12" cy="1" r="5" />
            </g>
          </g>
        ))}
      </svg>
      <canvas ref={canvas} className="run-pieces" aria-hidden />
      {toy.names.map((n) => <span key={n.text} className="run-name" style={place(n.at)}>{say(n.text)}</span>)}

      {toy.controls.map((c) => {
        if (c.kind === 'sun') return null
        const isOn = on[c.id]
        const words = c.kind === 'send' ? say(c.name) : c.kind === 'tie' ? say(isOn ? c.take : c.give) : say(isOn ? 'Shut the stomata' : 'Open the stomata')
        return (
          <button key={c.id} type="button" className={`run-control run-control--${c.kind}`} style={place(c.at)} data-first={first === c.id || undefined}
            aria-pressed={c.kind === 'send' ? isOn : undefined} aria-label={c.kind === 'send' ? say('Send the sugar to: {place}', { place: say(c.name) }) : words}
            onClick={() => turn(c.id, c.kind === 'send' ? true : !isOn)}>
            <span className="run-tag" style={c.kind === 'send' ? undefined : { transform: `translate(calc(-50% + ${((c.tag.x - c.at.x) / WIDE) * 100}cqw), calc(-50% + ${((c.tag.y - c.at.y) / WIDE) * 100}cqw))` }}>{words}</span>
          </button>
        )
      })}
      <div ref={handle} className="run-sun" role="slider" tabIndex={0} aria-label={say('The sun')} aria-valuemin={0} aria-valuemax={1} aria-valuenow={on.sun ? 1 : 0}
        aria-valuetext={on.sun ? say('It is up') : say('It is down')} data-first={first === 'sun' || undefined} onPointerDown={drag} onKeyDown={keys}>
        <span className="run-tag">{say('Drag the sun')}</span>
      </div>
    </div>
  )
}

const stars = Array.from({ length: 26 }, (_, i) => ({ x: 12 + ((i * 97) % 378), y: 12 + ((i * 53) % 330), r: 1.3 + (i % 3) * 0.6 }))
