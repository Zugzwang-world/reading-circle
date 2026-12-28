// Opening without a connection: what the worker hands back and what it leaves alone, and which kept files are let go.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { olderVersions } from '../src/offline/older-versions'
import { perhapsNewer, tryAgain } from '../src/offline/try-again'

const site = 'https://reading.test'
type Sent = { url: string; method?: string; mode?: string }

// Runs the real worker with a network that is up, down or slow, and tells what it gave: a reply, or nothing when it stood aside.
// With a slow one the worker's patience is over before the network answers; otherwise it never runs out.
async function worker(sent: Sent, { up, slow, kept }: { up: boolean; slow?: boolean; kept: Record<string, string> }) {
  const heard: Record<string, (event: unknown) => void> = {}
  const patience = (wake: () => void) => { if (slow) wake() }
  const network = async (request: Sent) => { if (slow) await new Promise((later) => setTimeout(later, 20)); if (!up) throw new TypeError('no connection'); return `network ${request.url}` }
  const caches = { open: async () => ({ match: async (name: Sent | string) => kept[typeof name === 'string' ? name : name.url] }) }
  const code = readFileSync(resolve(import.meta.dirname, '../public/sw.js'), 'utf8')
  new Function('addEventListener', 'caches', 'fetch', 'location', 'skipWaiting', 'setTimeout', code)((name: string, listen: (event: unknown) => void) => { heard[name] = listen }, caches, network, { origin: site }, () => {}, patience)
  let given: Promise<string> | undefined
  heard.fetch({ request: { method: 'GET', mode: 'cors', ...sent }, respondWith: (reply: Promise<string>) => { given = reply } })
  return given
}
const page = { url: `${site}/`, mode: 'navigate' }
const file = { url: `${site}/assets/alice-text-AAAAAAAA.js` }

test('with a connection the page comes from the network, even when one is kept', async () => {
  assert.equal(await worker(page, { up: true, kept: { '/': 'kept page' } }), `network ${site}/`)
})
test('without one the kept page opens, whatever address of the app was asked for', async () => {
  assert.equal(await worker(page, { up: false, kept: { '/': 'kept page' } }), 'kept page')
  assert.equal(await worker({ ...page, url: `${site}/anything` }, { up: false, kept: { '/': 'kept page' } }), 'kept page')
})
test('when the network does not answer in time the kept page opens, and with nothing kept it is waited for', async () => {
  assert.equal(await worker(page, { up: true, slow: true, kept: { '/': 'kept page' } }), 'kept page')
  assert.equal(await worker(page, { up: true, slow: true, kept: {} }), `network ${site}/`)
  await assert.rejects(worker(page, { up: false, slow: true, kept: {} }), /no connection/)
})
test('a page asked for with "newest" is waited for, and the kept one still opens when the connection goes', async () => {
  const newest = { ...page, url: `${site}/?newest=1` }
  assert.equal(await worker(newest, { up: true, slow: true, kept: { '/': 'kept page' } }), `network ${site}/?newest=1`)
  assert.equal(await worker(newest, { up: false, slow: true, kept: { '/': 'kept page' } }), 'kept page')
})
test('with nothing kept, the browser says itself that there is no connection', async () => {
  await assert.rejects(worker(page, { up: false, kept: {} }), /no connection/)
})
test('a file of the app is taken from what is kept first, and from the network when it is not there', async () => {
  assert.equal(await worker(file, { up: true, kept: { [file.url]: 'kept file' } }), 'kept file')
  assert.equal(await worker(file, { up: true, kept: {} }), `network ${file.url}`)
})
test('nothing that is asked of Sarvam goes through the worker', async () => {
  for (const sent of [{ url: `${site}/api/mark`, method: 'POST' }, { url: `${site}/api/translate?book=leaf` }, { url: `${site}/assets/x.js`, method: 'POST' }, { url: 'https://elsewhere.test/assets/x.js' }]) {
    assert.equal(await worker(sent, { up: true, kept: {} }), undefined, sent.url)
  }
})

test('the website beside the app is never answered with the app', async () => {
  for (const url of [`${site}/site/`, `${site}/site`, `${site}/site/app/index.html?visit=say`]) {
    assert.equal(await worker({ ...page, url }, { up: false, kept: { '/': 'kept page' } }), undefined, url)
  }
  assert.equal(await worker({ ...page, url: `${site}/sites` }, { up: false, kept: { '/': 'kept page' } }), 'kept page')
})

const at = (name: string) => `${site}/assets/${name}`
test('a file is let go once the same one is here in a newer version', () => {
  const kept = [`${site}/`, at('alice-text-AAAAAAAA.js'), at('alice-text-BBBBBBBB.js'), at('index-AAAAAAAA.css'), at('index-_a-BcD1_.js'), at('Novel-AAAAAAAA.js')]
  assert.deepEqual(olderVersions(kept, [at('alice-text-BBBBBBBB.js'), at('index-CCCCCCCC.js')]), [at('alice-text-AAAAAAAA.js'), at('index-_a-BcD1_.js')])
})
test('two files of one name that are both in use both stay', () => {
  const both = [at('picture-AAAAAAAA.js'), at('picture-BBBBBBBB.js')]
  assert.deepEqual(olderVersions(both, both), [])
})

// Presses "Try again" in version A (or does something else there), and tells how the page was opened again, if it was.
async function pressed(server: string | undefined, goesOn = false, press: () => Promise<void> = tryAgain, tried: Record<string, string> = {}) {
  const done: string[] = []
  const page = (name: string) => `<script src="/assets/index-${name}.js"></script>`
  const location = { href: `${site}/#/read/alice/s1`, reload: () => done.push('opened again'), replace: (to: string) => done.push(to) }
  const stand = {
    sessionStorage: { getItem: (k: string) => tried[k] ?? null, setItem: (k: string, v: string) => { tried[k] = v } },
    location, document: { documentElement: { outerHTML: page('AAAAAAAA') }, querySelectorAll: () => [{ href: at('HandsFree-AAAAAAAA.js') }] },
    fetch: async (url: string) => { if (String(url).startsWith(at(''))) done.push(`asked anew for ${url.slice(at('').length)}`); if (goesOn) location.href = `${site}/#/`; if (!server) throw new TypeError('no connection'); return new Response(page(server)) },
  }
  const before = Object.keys(stand).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const)
  for (const [name, value] of Object.entries(stand)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
  try { await press() } finally {
    for (const [name, was] of before) { if (was) Object.defineProperty(globalThis, name, was); else delete (globalThis as Record<string, unknown>)[name] }
  }
  return done
}
test('"Try again" asks for the newest page only when the server has a newer one, so nobody is held on an old version', async () => {
  assert.deepEqual(await pressed('BBBBBBBB'), [`${site}/?newest=1#/read/alice/s1`])
  assert.deepEqual(await pressed('AAAAAAAA'), ['asked anew for HandsFree-AAAAAAAA.js', 'opened again'], 'a file that had not come is asked for past Safari’s memory first')
  assert.deepEqual(await pressed(undefined), ['asked anew for HandsFree-AAAAAAAA.js', 'opened again'])
})
test('someone who went back to the shelf meanwhile is left alone', async () => {
  assert.deepEqual(await pressed('AAAAAAAA', true), [])
})

test('an address this version does not know opens the newer one, once, and otherwise nothing moves', async () => {
  const tried = {}
  assert.deepEqual(await pressed('BBBBBBBB', false, perhapsNewer, tried), [`${site}/?newest=1#/read/alice/s1`])
  assert.deepEqual(await pressed('BBBBBBBB', false, perhapsNewer, tried), [])
  assert.deepEqual(await pressed('AAAAAAAA', false, perhapsNewer), [])
  assert.deepEqual(await pressed(undefined, false, perhapsNewer), [])
})
