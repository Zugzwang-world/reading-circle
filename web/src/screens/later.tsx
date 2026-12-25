// A screen in a file of its own, fetched when it is needed or a little before.
// React's own lazy() shows an empty page for a third of a second even when the file is already here. This one doesn't.
import { lazy, useState, type ComponentType } from 'react'

export function later<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  let here: ComponentType<P> | undefined
  const fetchIt = () => load().then((file) => { here = file.default; return file })
  const Waiting = lazy(fetchIt)
  function Later(props: P) {
    const [Now] = useState<ComponentType<P>>(() => here ?? Waiting) // chosen once, so a screen is never drawn anew half way
    return <Now {...props} />
  }
  return Object.assign(Later, { fetchAhead: () => { void fetchIt().catch(() => {}) } })
}
