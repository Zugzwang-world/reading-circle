// The size of the stage in rem, so the last two scenes can lay their pictures out against the track (88% of the
// height) and the engine (a share of the width). Also used by the End scene.
import { useLayoutEffect, useState, type RefObject } from 'react'

export interface Stage { W: number; H: number; fs: number; wide: boolean; /** where the rail is, from the top */ seam: number }
const make = (w: number, h: number, fs: number): Stage => ({ W: w / fs, H: h / fs, fs, wide: w / h > 0.9, seam: (h * 0.88) / fs })

export function useStage(ref: RefObject<HTMLElement | null>): Stage {
  const [s, set] = useState(() => make(innerWidth, innerHeight, 16))
  useLayoutEffect(() => {
    const read = () => {
      const el = ref.current; if (!el) return
      const fs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight
      set((o) => { const n = make(w, h, fs); return Math.abs(o.W - n.W) < 0.01 && Math.abs(o.H - n.H) < 0.01 && o.fs === n.fs ? o : n })
    }
    read()
    const watch = new ResizeObserver(read); watch.observe(ref.current!); addEventListener('resize', read)
    return () => { watch.disconnect(); removeEventListener('resize', read) }
  }, [ref])
  return s
}
