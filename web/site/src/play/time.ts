// Time for the scenes. A scene is a plain function of its own seconds, so any moment can be drawn again, on a page or in a film.
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Things arrive quickly and settle without a bounce. */
export const settle = (x: number) => { const t = clamp(x); return 1 - (1 - t) ** 3.4 }
/** Slow at both ends: the camera, the train, anything heavy. */
export const glide = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10) }
/** 0 before `from`, 1 after `from + dur`. */
export const on = (t: number, from: number, dur = 0.7) => settle((t - from) / dur)
export const go = (t: number, from: number, dur = 1.4) => glide((t - from) / dur)
/** In at `a`, out at `b`. */
export const during = (t: number, a: number, b: number, dur = 0.7) => on(t, a, dur) * (1 - on(t, b, dur * 0.6))
export const wave = (t: number, every: number, shift = 0) => Math.sin((t / every + shift) * Math.PI * 2)
/** The same number for the same seed, so a film and a page show the same picture. */
export const rand = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
