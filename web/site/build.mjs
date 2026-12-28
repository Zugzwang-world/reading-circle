// Puts the website into dist/site, next to the app that `vite build` has just put into dist.
//   node site/build.mjs      (in web, after `vite build`)
// Three steps: the website; the small script that plays the app for a guided visit; and one more build of the app, with that
// script in front of it. This copy sleeps like any other until its address has ?visit=, and only the judges' view opens it.
import { cpSync, globSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import react from '@vitejs/plugin-react'

const site = fileURLToPath(new URL('.', import.meta.url)), web = fileURLToPath(new URL('..', import.meta.url))
const out = `${web}dist/site`, app = `${out}/app`

await build({
  root: site, configFile: false, base: '/site/', logLevel: 'warn', plugins: [react()],
  build: { outDir: out, emptyOutDir: true, chunkSizeWarningLimit: 1500 },
})
await build({ root: web, base: './', logLevel: 'warn', build: { outDir: app, emptyOutDir: true } })
await build({
  root: site, configFile: false, publicDir: false, logLevel: 'warn',
  build: { outDir: app, emptyOutDir: false, lib: { entry: `${site}src/guide/hand.ts`, formats: ['iife'], name: 'visit', fileName: () => 'visit.js' } },
})

// Before the app's own script, so that the visit's replies are there when the app asks its first question.
const page = `${app}/index.html`, html = readFileSync(page, 'utf8'), own = '<script type="module"'
if (html.split(own).length !== 2) throw new Error('The app’s page has changed: expected one module script in it')
writeFileSync(page, html.replace(own, `<script src="./visit.js"></script>\n    ${own}`))
cpSync(`${site}src/guide/voice`, `${app}/voice`, { recursive: true })
// What only the app at the front address needs.
for (const name of globSync('{robots.txt,sw.js,share.jpg,apple-touch-icon.png,icon-*.png}', { cwd: app })) rmSync(`${app}/${name}`)
