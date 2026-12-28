// Springs and small helpers shared by every scene. No library.
import { useEffect, useRef, useState } from 'react'

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// k: pull, c: drag. settle = arrives and stops. tug = overshoots once. lazy = slack thread.
export const SPRINGS = { settle: { k: 210, c: 26 }, tug: { k: 420, c: 20 }, lazy: { k: 46, c: 8 } } as const
export type SpringName = keyof typeof SPRINGS

// The same springs as CSS easings, for element.animate().
export const EASE = {
  settle: 'linear(0, 0.047 3.2%, 0.171 6.9%, 0.529 15.1%, 0.713 20.3%, 0.846 25.9%, 0.932 32%, 0.98 39%, 1.003 48%, 1.006 60%, 1)',
  tug: 'linear(0, 0.063 2.4%, 0.244 5.2%, 0.807 12.7%, 1.035 16.9%, 1.151 21.4%, 1.166 25%, 1.129 29.6%, 1.01 39.7%, 0.972 46.6%, 0.976 54%, 1.004 70.6%, 1)',
  fold: 'cubic-bezier(.7,0,.2,1)',
  leave: 'cubic-bezier(.5,0,.9,.4)',
}

/** element.animate with our springs; resolves when done, and jumps to the end when motion is reduced. */
export function play(el: Element | null, frames: Keyframe[] | PropertyIndexedKeyframes, ms = 420, ease: keyof typeof EASE = 'settle', delay = 0) {
  if (!el) return Promise.resolve()
  const a = el.animate(frames, { duration: reduced() ? 1 : ms, delay: reduced() ? 0 : delay, easing: EASE[ease], fill: 'both' })
  return a.finished.then(() => undefined, () => undefined)
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reduced() ? Math.min(ms, 30) : ms))
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** A value that springs to its target; calls onFrame every frame without re-rendering React. */
export function springValue(initial: number, name: SpringName, onFrame: (v: number) => void) {
  let x = initial, v = 0, target = initial, raf = 0, last = 0
  const step = (t: number) => {
    const { k, c } = SPRINGS[name]
    let dt = Math.min(0.032, (t - (last || t)) / 1000) ; last = t
    while (dt > 0) { const h = Math.min(dt, 1 / 240); v += (k * (target - x) - c * v) * h; x += v * h; dt -= h }
    if (Math.abs(target - x) < 0.0005 && Math.abs(v) < 0.005) { x = target; v = 0; raf = 0; last = 0; onFrame(x); return }
    onFrame(x); raf = requestAnimationFrame(step)
  }
  return {
    to(t: number) { target = t; if (reduced()) { x = t; v = 0; onFrame(x); return } if (!raf) { last = 0; raf = requestAnimationFrame(step) } },
    /** follow a finger: no spring, but remembers speed for the release */
    set(n: number, speed = 0) { x = n; target = n; v = speed; onFrame(x) },
    get: () => x,
    stop() { cancelAnimationFrame(raf); raf = 0 },
  }
}

/** Runs fn every frame while on is true. */
export function useFrame(fn: (t: number, dt: number) => void, on = true) {
  const f = useRef(fn); f.current = fn
  useEffect(() => {
    if (!on) return
    let raf = 0, last = performance.now()
    const go = (t: number) => { f.current(t, Math.min(0.05, (t - last) / 1000)); last = t; raf = requestAnimationFrame(go) }
    raf = requestAnimationFrame(go)
    return () => cancelAnimationFrame(raf)
  }, [on])
}

/** 0,1,2… on a schedule: steps(400, 900) goes to 1 after 400 ms and to 2 after 900 ms more. */
export function useSteps(gaps: number[], on = true) {
  const [n, set] = useState(0)
  useEffect(() => {
    if (!on) { set(0); return }
    let alive = true, i = 0, id = 0
    const next = () => { if (i >= gaps.length) return; id = window.setTimeout(() => { if (alive) { i++; set(i); next() } }, reduced() ? 20 : gaps[i]) }
    next()
    return () => { alive = false; clearTimeout(id) }
  }, [on])
  return n
}

export const buzz = (p: number | number[]) => { try { navigator.vibrate?.(p) } catch { /* not on iPhone */ } }

/** Small steady random numbers from any text, so the same answer always makes the same cloth. */
export function seeded(text: string) {
  let h = 2166136261
  for (const ch of text) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 16777619) }
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
