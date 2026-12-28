// The land and the line behind a page that is not the ride. Change its numbers and the camera travels there.
import { useEffect, useRef } from 'react'
import { Land } from '../world/land'
import { css, lightAt } from '../world/light'
import { Line, type LineHandle } from '../world/Line'
import { glide, lerp, reduced } from './time'

export interface Place { cam: number; light: number; train?: number; size?: number; horizon?: number; seam?: number; /** no moon or sun where words stand */ clear?: boolean }
const none: string[][] = []
export function Backdrop({ cam, light, train = -0.3, size = 1, horizon = 0.66, seam = 0.88, clear = false }: Place) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), line = useRef<LineHandle>(null)
  const goal = useRef<number[]>([]), move = useRef<() => void>(null)
  const off = useRef(clear); off.current = clear
  goal.current = [cam, light, train, size, horizon, seam]
  useEffect(() => {
    let land: Land | null = null; try { land = new Land(canvas.current!) } catch { canvas.current!.style.display = 'none' }
    const ask = new URLSearchParams(location.search), at = [...goal.current], still = reduced() || ask.has('film'); if (land && ask.has('flat')) land.sharp = 0.3
    let from = [...at], t0 = -1e9, raf = 0, W = 1, H = 1
    const draw = (t: number) => {
      const [c, l, tr, s, h, se] = at, L = lightAt(l); if (off.current || W / H <= 0.9) { L.sun[3] = 0 }
      land?.draw({ cam: c, horizon: h, zoom: 1, t, open: 1, seam: se }, L)
      line.current?.draw({ cam: c, seam: se * H, x: tr * W, size: (s * parseFloat(getComputedStyle(document.documentElement).fontSize)) / 16, bank: css(L.bank), t, open: 1 })
    }
    const tick = (ms: number) => { raf = 0; const u = still ? 1 : Math.min(1, (ms - t0) / 1300); goal.current.forEach((g, i) => { at[i] = lerp(from[i], g, glide(u)) }); draw(ms / 1000); if (u < 1) raf = requestAnimationFrame(tick) }
    move.current = () => { from = [...at]; t0 = performance.now(); if (!raf) raf = requestAnimationFrame(tick) }
    const size = () => { W = box.current!.clientWidth; H = box.current!.clientHeight; land?.size(W, H, devicePixelRatio || 1); line.current?.size(W, H); draw(performance.now() / 1000) }
    size(); addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [])
  useEffect(() => move.current?.(), [cam, light, train, size, horizon, seam])
  return <div className="bd" ref={box} aria-hidden="true"><canvas className="jr-land" ref={canvas} /><Line ref={line} boards={none} cams={() => []} /></div>
}
