// What "Try again" does after a file did not arrive. On a slow connection the worker (public/sw.js) opens the kept page,
// and when that page is of an older version its missing file will never come. So this asks the server first, and takes the time
// it needs. If a newer version is there, the address says so, and the worker waits for it. The kept page stays, for the case
// that the connection goes before the new one is here.
import { firstTry, newerVersion } from '../engine/newer-version'

export async function tryAgain() {
  const asked = location.href
  const newer = await newerVersion(30_000)
  if (location.href !== asked) return // they have gone on to something else meanwhile
  if (!newer) { await fetchAnew(); return location.reload() }
  openNewest(asked)
}
// Safari remembers that a file asked for ahead did not come, and gives the same answer after a reload, also when the
// connection is back. Asked for once more past its memory, the file is there. The other browsers forget by themselves.
async function fetchAnew() {
  const came = new Set((performance.getEntriesByType('resource') as PerformanceResourceTiming[]).filter((file) => file.decodedBodySize > 0).map((file) => file.name))
  const ahead = [...document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"]')].map((link) => link.href)
  await Promise.all(ahead.filter((url) => !came.has(url)).map((url) => fetch(url, { cache: 'reload' }).catch(() => {})))
}
function openNewest(address: string) {
  const to = new URL(address)
  to.searchParams.set('newest', '1')
  location.replace(to.href)
}

/** For an address this version does not know, such as a kind of link made by a later one: if the server has that one, it is opened. */
export async function perhapsNewer() {
  const asked = location.href
  const newer = await newerVersion(30_000)
  if (newer && location.href === asked && firstTry(newer)) openNewest(asked)
}

/** Takes that word out of the address again, once the page is open. */
export function tidyAddress() {
  const here = new URL(location.href)
  if (!here.searchParams.has('newest')) return
  here.searchParams.delete('newest')
  history.replaceState(history.state, '', here.href)
}
