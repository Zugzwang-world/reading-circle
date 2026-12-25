// Carries the book you tapped from the shelf to its door, so it reads as one object moving.
// The two screens fade past each other; a copy of the cover floats above both, then the door takes over.
// The copy is on a spring: when the door says where the book goes, it bends towards it without stopping.
type Place = { x: number; y: number; scale: number }
type Copy = { bookId: string; node: HTMLElement; width: number; at: Place; speed: Place; goal: Place; last: number; landed?: () => void }
let copy: Copy | undefined

const drop = () => { copy?.node.remove(); copy?.landed?.(); copy = undefined }

function fly(c: Copy, time: number) {
  if (copy !== c) return
  let far = 0
  const all = Math.min((time - c.last) / 1000, 0.034)
  c.last = time
  for (let left = all; left > 0; left -= 1 / 120) {
    const dt = Math.min(left, 1 / 120)
    for (const k of ['x', 'y', 'scale'] as const) {
      c.speed[k] += (190 * (c.goal[k] - c.at[k]) - 25 * c.speed[k]) * dt
      c.at[k] += c.speed[k] * dt
    }
  }
  for (const k of ['x', 'y', 'scale'] as const) far += (Math.abs(c.goal[k] - c.at[k]) + Math.abs(c.speed[k]) * 0.03) * (k === 'scale' ? c.width : 1)
  if (c.landed && far < 0.8) { c.at = c.goal; put(c); c.landed(); c.landed = undefined; return }
  put(c)
  requestAnimationFrame((t) => fly(c, t))
}
const put = ({ node, at }: Copy) => { node.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) scale(${at.scale})` }

export function lift(bookId: string, cover: HTMLElement) {
  drop()
  const from = cover.getBoundingClientRect()
  const node = document.createElement('div')
  node.setAttribute('aria-hidden', 'true')
  node.style.cssText = `position:fixed;left:0;top:0;width:${cover.offsetWidth}px;height:${cover.offsetHeight}px;transform-origin:0 0;z-index:40;pointer-events:none;will-change:transform`
  const twin = cover.cloneNode(true) as HTMLElement
  // A copied canvas comes out blank, so its picture is drawn across.
  const drawn = cover.querySelectorAll('canvas')
  twin.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d')?.drawImage(drawn[i], 0, 0))
  node.append(twin)
  node.dataset.kind = cover.closest<HTMLElement>('[data-kind]')?.dataset.kind
  document.body.append(node)
  const left = cover.closest<HTMLElement>('.hangbook')
  if (left) left.style.visibility = 'hidden' // one book, not two
  const scale = from.width / cover.offsetWidth
  const c: Copy = {
    bookId, node, width: cover.offsetWidth, last: performance.now(),
    at: { x: from.left, y: from.top, scale }, speed: { x: 0, y: 0, scale: 0 },
    goal: { x: from.left - from.width * 0.06, y: from.top - 34, scale: scale * 1.12 },
  }
  copy = c
  put(c)
  requestAnimationFrame((t) => fly(c, t))
  setTimeout(() => { if (copy === c) drop() }, 2500) // never leave a copy behind
}

// Resolves when the copy has landed exactly on `cover`. Resolves false at once if this book was not carried here.
export async function land(bookId: string, cover: HTMLElement): Promise<boolean> {
  if (!copy || copy.bookId !== bookId) { drop(); return false }
  const c = copy
  const to = cover.getBoundingClientRect()
  c.goal = { x: to.left, y: to.top, scale: to.width / c.width }
  await new Promise<void>((done) => { c.landed = done })
  return true
}

export const carrying = (bookId: string) => copy?.bookId === bookId
export const letGo = drop
