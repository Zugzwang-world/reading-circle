import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { devApi } from './dev-api.ts'

// A stylesheet in the head holds back everything on the page until it has come. Below the first few words it holds back only the app.
const looksLast: Plugin = {
  name: 'looks-last', apply: 'build',
  transformIndexHtml: { order: 'post', handler: (html) => {
    const looks = html.match(/\s*<link rel="stylesheet"[^>]*>/g) ?? []
    return looks.reduce((page, link) => page.replace(link, ''), html).replace(/\s*<\/body>/, `${looks.join('')}\n  </body>`)
  } },
}

// Static single-page app: `vite build` writes dist/, which Vercel serves.
// Files in api/ are Vercel Functions. Under `npm run dev` and `npm start` the dev-api plugin runs them; on Vercel, Vercel does.
export default defineConfig({
  plugins: [react(), devApi(), looksLast],
  // Only VITE_* variables reach the browser. Server keys stay in the functions.
  envPrefix: ['VITE_'],
  build: { chunkSizeWarningLimit: 1500 },
})
