// What "Try again" does after a file did not arrive. On a slow connection the worker (public/sw.js) opens the kept page,
// and when that page is of an older version its missing file will never come. So this asks the server first, and takes the time
// it needs. If a newer version is there, the address says so, and the worker waits for it. The kept page stays, for the case
// that the connection goes before the new one is here.
import { newerVersion } from '../engine/newer-version'

export async function tryAgain() {
  const asked = location.href
  const newer = await newerVersion(30_000)
  if (location.href !== asked) return // they have gone on to something else meanwhile
  if (!newer) return location.reload()
  const to = new URL(asked)
  to.searchParams.set('newest', '1')
  location.replace(to.href)
}

/** Takes that word out of the address again, once the page is open. */
export function tidyAddress() {
  const here = new URL(location.href)
  if (!here.searchParams.has('newest')) return
  here.searchParams.delete('newest')
  history.replaceState(history.state, '', here.href)
}
