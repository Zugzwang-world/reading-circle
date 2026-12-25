import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { devApi } from './dev-api.ts'

// Static single-page app: `vite build` writes dist/, which Vercel serves.
// Files in api/ are Vercel Functions. Under `npm run dev` and `npm start` the dev-api plugin runs them; on Vercel, Vercel does.
export default defineConfig({
  plugins: [react(), devApi()],
  // Only VITE_* variables reach the browser. Server keys stay in the functions.
  envPrefix: ['VITE_'],
  build: { chunkSizeWarningLimit: 1500 },
})
