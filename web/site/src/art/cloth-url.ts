// A painted cloth as a picture that SVG and CSS can use. Painted once, small, and kept.
import { useEffect, useState } from 'react'
import { cloth, inTurn } from './more-cloth'
const kept = new Map<string, Promise<string>>()
export const clothUrl = (name: string, w = 300): Promise<string> => {
  const key = name + w; let p = kept.get(key)
  if (!p) kept.set(key, (p = new Promise((done) => inTurn(() => { const src = cloth(name), c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * 1.4); const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); c.toBlob((b) => done(b ? URL.createObjectURL(b) : ''), 'image/webp', 0.9) }))))
  return p
}
export function useCloth(name: string, w = 300): string | undefined {
  const [u, set] = useState<string>()
  useEffect(() => { let on = true; clothUrl(name, w).then((v) => on && set(v)); return () => { on = false } }, [name, w])
  return u
}
