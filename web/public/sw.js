// Lets the app open without a connection, or on a bad one. It only hands back files that the page has kept
// (src/offline/keep.ts). It stores nothing itself and knows no file by name, so a new version of the app needs no new one of these.
const PATIENCE = 5000 // how long the network may take to answer before the kept page opens instead

addEventListener('install', () => skipWaiting())

addEventListener('fetch', (event) => {
  const { request } = event
  const { origin, pathname, searchParams } = new URL(request.url)
  // What a reader says goes to /api and passes by here untouched.
  // The website beside the app, under /site/, is not the app: without a connection the browser says so itself.
  if (request.method !== 'GET' || origin !== location.origin || /^\/site(\/|$)/.test(pathname)) return

  if (request.mode === 'navigate') event.respondWith(page(request, searchParams.has('newest')))
  // A file in assets never changes under its name, so a kept one is as good as a new one.
  else if (pathname.startsWith('/assets/')) event.respondWith(kept(request).then((file) => file ?? fetch(request)))
})

const kept = (name) => caches.open('reading-circle:files').then((files) => files.match(name, { ignoreVary: true }))

// The page itself is always asked for first, so whoever has a working connection gets the newest version. When a kept
// one opened instead, it stays open: the next visit on a better connection brings the new version.
// newest: the reader pressed "Try again" and a newer version is there (src/offline/try-again.ts), so it is waited for.
function page(request, newest) {
  const fresh = fetch(request)
  const mine = kept('/').catch(() => undefined)
  const late = new Promise((wake) => setTimeout(wake, PATIENCE)).then(() => mine).then((had) => had ?? fresh)
  return (newest ? fresh : Promise.race([fresh, late])).catch(async (err) => (await mine) ?? Promise.reject(err))
}
