// The real app inside the drawn phone: its own build, 390 wide, scaled to the glass.
import { useLayoutEffect, useRef, useState } from 'react'
/** The copy of the app that the needle plays, beside the website (build.mjs). */
export const APP = `${import.meta.env.BASE_URL}app/index.html`
/** The app itself, at the front address, with its server behind it. A copy of the website on its own has only the one beside it. */
export const FRONT = import.meta.env.BASE_URL === './' ? APP : '/'
export function AppFrame({ src, title, tall = 780, seen = true, onFrame }: { src: string; title: string; tall?: number; /** a page can be made ready behind the one that shows */ seen?: boolean; onFrame?: (el: HTMLIFrameElement | null) => void }) {
  const box = useRef<HTMLDivElement>(null), [k, set] = useState(0)
  useLayoutEffect(() => { const f = () => set(box.current!.clientWidth / 390), w = new ResizeObserver(f); f(); w.observe(box.current!); return () => w.disconnect() }, [])
  return (
    <div ref={box} className="af" data-seen={seen || undefined} inert={!seen}>
      {k > 0 && <iframe ref={onFrame} src={src} title={title} allow="autoplay; microphone" style={{ width: 390, height: tall, transform: `scale(${k})` }} />}
    </div>
  )
}
