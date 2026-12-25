// What the thread does with an answer: it ties it into a knot, then its end looks up through the lines for as long as
// Sarvam needs, and when the reply is here it goes on from wherever it is to the right line and round it.
// Everything moves in one loop outside React, and the loop stops when the thread is still.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Knot } from '../../thread'
import { lineThrough, twist, walk } from '../../thread/yarn'
import { play } from '../../ui/sound'
import { climb, climbToLoop, knotAt, loopPath, tying, type Box, type Places, type Point } from './loop-path'
import { makeRope } from './rope'
import type { Outcome } from './verdicts'

const NODES = 150, TIED = 40 // the knot sits on node 40: what comes before it lies still, what comes after does the looking
const LIFT = 300, HOLD = 110, SNAP = 80 // milliseconds: the loop is let down, held a moment, pulled shut
const ROUND = 780 // from the found line, once round it
const YARN = 4

// How the thread ends up round the line. room: space round it. part: how much of the way round.
type Hold = { room: number; sag: number; part: number; stiff: number; calm: number; tie?: boolean; sway?: boolean; nudge?: boolean }
const holds: Record<'yes' | 'some' | 'look' | 'unsure' | 'here', Hold> = {
  yes: { room: 7, sag: 0, part: 1, stiff: 420, calm: 13, tie: true }, // pulled tight and knotted
  some: { room: 9, sag: 0, part: 0.56, stiff: 160, calm: 13 }, // goes part of the way: there is more in the line
  look: { room: 12, sag: 9, part: 1, stiff: 90, calm: 9, nudge: true }, // stays open and gives two soft tugs: look here
  unsure: { room: 13, sag: 5, part: 0.84, stiff: 60, calm: 9, sway: true }, // never closes, and sways as if weighing it
  here: { room: 10, sag: 3, part: 1, stiff: 120, calm: 12 },
}
const holdOf: Record<Outcome, Hold> = { right: holds.yes, partly: holds.some, on_page: holds.some, not_yet: holds.look, unsure: holds.unsure, unreachable: holds.unsure, no_answer: holds.here, shown: holds.here }

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const loopSize = (t: number) => (t < LIFT ? 26 * (1 - (1 - t / LIFT) ** 3) : t < LIFT + HOLD ? 26 + (5 * (t - LIFT)) / HOLD : 31 * (1 - clamp((t - LIFT - HOLD) / SNAP) ** 2))
const buzz = (beat: number | number[]) => { try { navigator.vibrate?.(beat) } catch { /* not on this phone */ } }

// Places come from the layout, not the screen, so an element that is still gliding is measured where it will be.
function placeOf(el: HTMLElement, stage: HTMLElement): Box {
  let x = 0, y = 0
  for (let at: HTMLElement | null = el; at && at !== stage; at = at.offsetParent as HTMLElement | null) { x += at.offsetLeft; y += at.offsetTop }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

type Props = {
  stage: RefObject<HTMLElement | null>
  said: RefObject<HTMLElement | null> // the answer: the thread runs under it
  page: RefObject<HTMLElement | null> // holds the folded lines, each with its number in data-n
  line: RefObject<HTMLElement | null> // the line that proves it, once it has come forward
  startY?: number // where the thread was when the answer was given
  ties: boolean // false when the reader said nothing and only asked to see the line
  target?: number // the number of the line that settles it
  outcome: Outcome | null // null while Sarvam is still comparing
  found: boolean // the line has come forward
  onFound: (from: number) => void // the end is at the right line, this high on the stage
  onArrive: () => void
}

export default function AnswerThread(props: Props) {
  const still = !!useReducedMotion()
  const [tied, setTied] = useState(false)
  const [closed, setClosed] = useState<Point | null>(null)
  const now = useRef(props)
  now.current = props
  const shade = useRef<SVGPathElement>(null), yarn = useRef<SVGPathElement>(null), ply = useRef<SVGPathElement>(null)
  const lead = useRef<SVGCircleElement>(null), knot = useRef<SVGGElement>(null)
  const wake = useRef(() => {})
  const again = useRef(() => {})

  // The answer may still be coming in, so look again until it is there.
  const [there, setThere] = useState(false)
  useLayoutEffect(() => {
    let frame = 0
    const look = () => {
      const { stage, said, page } = now.current
      if (stage.current && said.current && page.current) setThere(true)
      else frame = requestAnimationFrame(look)
    }
    look()
    return () => cancelAnimationFrame(frame)
  }, [])

  useLayoutEffect(() => {
    if (!there) return
    const { stage, said, page, startY, ties } = now.current
    const root = stage.current!, words = said.current!, sheet = page.current!
    const rope = makeRope(NODES)
    const rows = [...sheet.querySelectorAll<HTMLElement>('[data-n]')]
    let mode: 'tie' | 'look' | 'go' | 'found' | 'round' | 'rest' = ties ? 'tie' : 'look'
    let frame = 0, last = 0, since = performance.now(), next = 0, row = rows.length, seen = -1
    let places: Places, rowsAt: number[] = [], room = 0, box: Box | null = null
    let end = { y: 0, v: 0 }, goal = 0
    let from = 0, grip = { q: 0, v: 0 }, nudges = 0

    // A long page is taller than its place on a phone: it slides past so that the line being looked at can be seen.
    const folded = sheet.firstElementChild as HTMLElement
    let slid = 0, top = 0, tall = 0
    const slide = (y: number) => {
      const over = Math.max(0, tall - room)
      slid = Math.min(over, Math.max(0, y - top - room * 0.45))
      if (over) folded.style.transform = `translateY(${-slid.toFixed(1)}px)`
    }

    const sizeUp = () => {
      const a = placeOf(words, root), b = placeOf(sheet, root), beside = b.x > a.x + a.w - 8
      const left = root.getBoundingClientRect().left
      const edge = beside ? -left - 24 : innerWidth - left + 24
      places = { y: a.y + a.h + 30, edge, margin: beside ? b.x - 26 : -Math.min(13, left - 9), knot: beside ? a.x + Math.min(a.w, 220) : root.clientWidth * 0.62 }
      top = b.y; room = sheet.clientHeight; tall = folded.offsetHeight
      rowsAt = rows.map((r) => {
        const first = r.firstElementChild as HTMLElement, final = r.lastElementChild as HTMLElement
        return b.y + (first.offsetTop + final.offsetTop + final.offsetHeight) / 2
      })
      const l = now.current.line.current
      if (l && now.current.found) box = placeOf(l, root)
    }
    const mark = (n: number) => {
      if (n === seen) return
      rows[seen]?.setAttribute('data-state', 'plain'); rows[n]?.setAttribute('data-state', 'now')
      seen = n
    }

    const hold = () => holdOf[now.current.outcome ?? 'shown']
    const layBefore = () => rope.lay([{ x: places.edge, y: places.y }, { x: places.knot, y: places.y }], 0, TIED)
    const layLook = () => { layBefore(); rope.lay(climb(places, end.y - slid), TIED, NODES - 1) }
    const way = () => {
      const h = hold(), r = 13 + (h.room - 13) * grip.q
      const lead = climbToLoop(places, box!, r), loop = walk(loopPath(box!, r, h.sag * grip.q), 7).points
      const long = (p: Point[]) => p.reduce((sum, a, i) => (i ? sum + Math.hypot(a.x - p[i - 1].x, a.y - p[i - 1].y) : 0), 0)
      const a = long(lead), b = long(loop)
      return { line: [...lead, ...loop], lead: a / (a + b), full: (a + b * h.part) / (a + b) }
    }
    const layRound = (p: number) => { const w = way(); layBefore(); rope.lay(w.line, TIED, NODES - 1, from + (w.full - from) * p) }

    const paint = () => {
      const points = rope.points(YARN * 1.5), d = lineThrough(points), tip = rope.at(NODES - 1), k = rope.at(TIED)
      shade.current?.setAttribute('d', d); yarn.current?.setAttribute('d', d)
      ply.current?.setAttribute('d', twist(points, YARN, 1))
      lead.current?.setAttribute('transform', `translate(${tip.x.toFixed(1)} ${tip.y.toFixed(1)})`)
      knot.current?.setAttribute('transform', `translate(${places.knot.toFixed(1)} ${k.y.toFixed(1)})`)
    }

    const arrive = (at: number) => {
      mode = 'rest'; since = at
      const h = hold()
      if (h.tie) { setClosed(knotAt(box!, h.room)); buzz([14, 40, 24]) } else buzz(10)
      now.current.onArrive()
    }

    // Moves the plan on. Returns true while there is something left to do.
    const plan = (at: number, dt: number): boolean => {
      const { outcome, target, found, onFound } = now.current
      if (mode === 'tie') {
        const t = at - since, size = loopSize(t)
        rope.lay(tying(places, size, t < LIFT + HOLD ? 9 * clamp(t / LIFT) : 0), 0, NODES - 1)
        if (t < LIFT + HOLD + SNAP) return true
        setTied(true); play('knot'); buzz([12, 26, 18])
        end = { y: places.y - 26, v: -300 }; mode = 'look'; next = 0
        rope.carry(layLook)
        rope.pluck(TIED, 0, -420); rope.pluck(TIED - 14, 0, 340); rope.pluck(TIED + 14, 0, 340) // the recoil runs out both ways, away from the words
        words.animate([{ transform: 'none' }, { transform: 'translateY(5px)', offset: 0.16 }, { transform: 'translateY(-1.5px)', offset: 0.5 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' })
        return true
      }
      if (mode === 'look' || mode === 'go') {
        if (outcome && mode === 'look') {
          if (target === undefined || !rows[target]) { mode = 'found'; onFound(0); return false }
          mode = 'go'; goal = rowsAt[target]
        } else if (mode === 'look' && at > next) {
          // Up through the lines, one or two at a time, resting longer on some; from the top it starts again.
          row = row <= 0 ? rows.length - 1 : Math.max(0, row - 1 - (row % 3 === 1 ? 1 : 0))
          goal = rowsAt[row] ?? places.y - 60
          next = at + 330 + ((row * 97) % 5) * 90
        }
        const quick = mode === 'go' ? 17 : 9
        end.v += (quick * quick * (goal - end.y) - 2 * quick * end.v) * dt
        end.y += end.v * dt
        slide(end.y)
        layLook()
        let near = 0
        for (let i = 1; i < rowsAt.length; i++) if (Math.abs(rowsAt[i] - end.y) < Math.abs(rowsAt[near] - end.y)) near = i
        if (Math.abs(rowsAt[near] - end.y) < 14) mark(near)
        if (mode === 'go' && Math.abs(goal - end.y) < 3 && Math.abs(end.v) < 60) {
          mark(target!); mode = 'found'; onFound(goal - slid)
        }
        return true
      }
      if (mode === 'found') return found && !!box // the page is changing; go on as soon as the line is there
      if (mode === 'round') {
        const t = clamp((at - since) / ROUND), p = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2
        layRound(p)
        if (t >= 1) arrive(at)
        return true
      }
      // The line is reached. It pulls tight, stays part way, gives two soft tugs, or sways.
      const h = hold(), t = at - since
      for (let i = 0; i < 4; i++) { grip.v += (h.stiff * (1 - grip.q) - h.calm * grip.v) * (dt / 4); grip.q += grip.v * (dt / 4) }
      layRound(1)
      if (h.nudge && nudges < 2 && t > 420 + nudges * 340) { nudges++; rope.pluck(NODES - 34, 0, 420, 12); buzz(8) }
      if (h.sway && t < 5200) { const calm = (1 - t / 5200) * dt; rope.pluck(NODES - 1, Math.sin(t / 420) * 260 * calm, Math.cos(t / 560) * 420 * calm, 16); return true }
      return Math.abs(1 - grip.q) > 0.004 || Math.abs(grip.v) > 0.02 || (!!h.nudge && nudges < 2)
    }

    const tick = (at: number) => {
      const dt = Math.min(0.034, last ? (at - last) / 1000 : 0.016)
      last = at
      const busy = plan(at, dt), moving = rope.step(dt)
      paint()
      frame = busy || moving ? requestAnimationFrame(tick) : 0
      if (!frame) last = 0
    }
    wake.current = () => { if (!frame && !still) frame = requestAnimationFrame(tick) }

    const lay = () => {
      if (mode === 'round' || mode === 'rest') { if (box) layRound(mode === 'rest' ? 1 : clamp((performance.now() - since) / ROUND)) }
      else if (mode !== 'tie') layLook()
    }
    // The line has come forward: find how far along the new way the end already is, and go on from there.
    again.current = () => {
      const tip = rope.at(NODES - 1)
      rope.carry(() => {
        sizeUp()
        if (!box) return layLook()
        const w = way()
        let far = 0, total = 0, best = 1e9
        w.line.forEach((p, i) => { if (i) total += Math.hypot(p.x - w.line[i - 1].x, p.y - w.line[i - 1].y); const gap = Math.hypot(p.x - tip.x, p.y - tip.y); p.x < places.margin + 6 && gap < best && ((best = gap), (far = total)) })
        // Between two far corners of the margin the nearest place lies on the straight part.
        const straight = Math.abs(tip.y - places.y) + Math.abs(places.margin - places.knot) - 9
        from = Math.min(w.lead, Math.max(far, straight) / total)
        mode = 'round'; since = performance.now()
        if (still) { grip = { q: 1, v: 0 }; from = 0 }
        layRound(still ? 1 : 0)
      })
    }

    sizeUp()
    end = { y: places!.y - 26, v: 0 }
    if (still) {
      // Every state at once, without movement.
      rope.lay([{ x: places!.edge, y: places!.y }, { x: places!.margin, y: places!.y }], 0, NODES - 1)
      setTied(true); mode = 'look'; paint()
      wake.current = () => {
        if (mode === 'look' && now.current.outcome) { mode = 'found'; now.current.onFound(0) }
        else if (mode === 'round') { rope.rest(); paint(); arrive(performance.now()) }
      }
    } else {
      if (ties) rope.lay(tying(places!, 0, 0), 0, NODES - 1); else { slide(end.y); layLook() }
      // It starts where the reader last saw it: under the field, or beyond the edge of the screen.
      const first = Array.from({ length: NODES }, (_, i) => rope.at(i))
      rope.startAt((i) => (ties ? { x: first[i].x, y: startY ?? first[i].y } : { x: places.edge, y: places.y }))
      paint()
      frame = requestAnimationFrame(tick)
    }

    const watch = new ResizeObserver(() => {
      if (mode === 'found' || !words.isConnected || !now.current.said.current) return // waiting for the line, or already leaving
      rope.carry(() => { sizeUp(); lay() })
      if (still) paint(); else wake.current()
    })
    for (const el of [root, words, sheet]) watch.observe(el)
    return () => { cancelAnimationFrame(frame); watch.disconnect(); folded.style.transform = ''; rows.forEach((r) => r.setAttribute('data-state', 'plain')) }
  }, [still, there])

  // The reply is here, or the line has come forward: go on.
  useEffect(() => { wake.current() }, [props.outcome, there])
  useLayoutEffect(() => { if (props.found) { again.current(); wake.current() } }, [props.found])

  return (
    <motion.svg className="AnswerThread" aria-hidden exit={{ opacity: 0, transition: { duration: 0.18 } }}>
      <g data-thread="" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path ref={shade} className="thread-shade" strokeWidth={YARN} transform={`translate(${YARN * 0.22} ${YARN * 0.42})`} />
        <path ref={yarn} className="AnswerThread-yarn" strokeWidth={YARN} />
        <path ref={ply} className="thread-ply AnswerThread-ply" strokeWidth={YARN * 0.26} />
      </g>
      <g ref={lead}><circle className="AnswerThread-lead" r={6} data-in={!!closed} /></g>
      {props.ties && <g ref={knot} opacity={tied ? 1 : 0}><Knot x={0} y={0} r={11} tied={tied} /></g>}
      {closed && <ClosingKnot {...closed} />}
    </motion.svg>
  )
}

// Mounted open and pulled shut at once, so it is seen being tied.
function ClosingKnot({ x, y }: Point) {
  const [tied, setTied] = useState(false)
  useEffect(() => { const soon = requestAnimationFrame(() => setTied(true)); return () => cancelAnimationFrame(soon) }, [])
  return <Knot x={x} y={y} r={9} tied={tied} />
}
