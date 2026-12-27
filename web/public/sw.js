// Lets the app open without a connection. It only hands back files that the page has kept (src/offline/keep.ts).
// It stores nothing itself and knows no file by name, so it is the same in every version of the app.
addEventListener('install', () => skipWaiting())

addEventListener('fetch', (event) => {
  const { request } = event
  const { origin, pathname } = new URL(request.url)
  // What a reader says goes to /api and passes by here untouched.
  if (request.method !== 'GET' || origin !== location.origin) return
  const kept = (name) => caches.open('reading-circle:files').then((files) => files.match(name, { ignoreVary: true }))

  // The page itself always comes from the network when there is one, so nobody is held on an old version.
  if (request.mode === 'navigate') event.respondWith(fetch(request).catch(async (err) => (await kept('/')) ?? Promise.reject(err)))
  // A file in assets never changes under its name, so a kept one is as good as a new one.
  else if (pathname.startsWith('/assets/')) event.respondWith(kept(request).then((file) => file ?? fetch(request)))
})
