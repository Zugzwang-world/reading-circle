// Carries the book you tapped from the shelf to its door, so it reads as one object moving.
// The two screens fade past each other; a copy of the cover floats above both, then the door takes over.
type Copy = { bookId: string; node: HTMLElement; width: number }
let copy: Copy | undefined

const drop = () => { copy?.node.remove(); copy = undefined }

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
  const scale = from.width / cover.offsetWidth
  copy = { bookId, node, width: cover.offsetWidth }
  node.animate(
    [{ transform: `translate(${from.left}px, ${from.top}px) scale(${scale})` }, { transform: `translate(${from.left - from.width * 0.04}px, ${from.top - 22}px) scale(${scale * 1.08})` }],
    { duration: 420, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'forwards' },
  )
  setTimeout(() => { if (copy?.node === node) drop() }, 2500) // never leave a copy behind
}

// Resolves when the copy has landed exactly on `cover`. Resolves false at once if this book was not carried here.
export async function land(bookId: string, cover: HTMLElement): Promise<boolean> {
  if (!copy || copy.bookId !== bookId) { drop(); return false }
  const { node, width } = copy
  const to = cover.getBoundingClientRect()
  const start = getComputedStyle(node).transform // wherever the lift has got to
  const end = `translate(${to.left}px, ${to.top}px) scale(${to.width / width})`
  await node.animate([{ transform: start }, { transform: end }], { duration: 460, easing: 'cubic-bezier(.3, .9, .3, 1)', fill: 'forwards' }).finished.catch(() => {})
  return true
}

export const carrying = (bookId: string) => copy?.bookId === bookId
export const letGo = drop
