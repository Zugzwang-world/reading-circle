// Keeps the app's own files in the browser, so that it opens again without a connection. public/sw.js hands them back.
// The files a page has loaded are kept first and the page itself last, so a kept page never points to a file that is not there.
import { nameIn } from '../engine/newer-version'
import { olderVersions } from './older-versions'

const FILES = 'reading-circle:files' // sw.js reads it under the same name
const SETTLED = 4000 // the first screen comes first

const ours = (files: PerformanceEntry[]) => [...new Set(files.map((file) => file.name))].filter((url) => url.startsWith(`${location.origin}/assets/`))
const loaded = () => ours(performance.getEntriesByType('resource'))

async function keepFiles(store: Cache, urls: string[]) {
  await Promise.all(urls.map(async (url) => {
    if (await store.match(url, { ignoreVary: true })) return
    const file = await fetch(url, { cache: 'force-cache' }) // it was loaded a moment ago, so it is not downloaded twice
    if (!file.ok) throw new Error(`${file.status} for ${url}`)
    await store.put(url, file)
  }))
}

async function keepPage(store: Cache) {
  const page = await fetch('/', { cache: 'no-store' })
  // A newer version may be on the server by now. Its files are not here, so its page is not kept yet.
  if (!page.ok || nameIn(await page.clone().text()) !== nameIn(document.documentElement.outerHTML)) return
  await store.put('/', page)
  const kept = (await store.keys()).map((request) => request.url)
  await Promise.all(olderVersions(kept, loaded()).map((url) => store.delete(url, { ignoreVary: true })))
}

/** ahead: the parts of the app that a reader may want later, on a train, and has not opened yet. */
export function keepTheApp(ahead: (() => Promise<unknown>)[]) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !('caches' in window)) return
  setTimeout(async () => {
    try {
      await navigator.serviceWorker.register('/sw.js')
      const store = await caches.open(FILES)
      const sparing = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
      if (!sparing) await Promise.all(ahead.map((load) => load()))
      await keepFiles(store, loaded())
      await keepPage(store)
      // From here on, each file is kept as it arrives: a long book when it is opened, the letters of another script.
      new PerformanceObserver((more) => { void keepFiles(store, ours(more.getEntries())).catch(() => {}) }).observe({ type: 'resource' })
    } catch { /* no connection just now, or no room: what was kept before still stands, and the next visit tries again */ }
  }, SETTLED)
}
