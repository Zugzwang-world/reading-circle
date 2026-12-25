import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static single-page app: `vite build` writes dist/, which Vercel serves.
// Files in api/ are Vercel Functions: they run under `vercel dev` or on Vercel, not under plain `vite`.
export default defineConfig({
  plugins: [react()],
  // Only VITE_* variables reach the browser. Server keys stay in the functions.
  envPrefix: ['VITE_'],
  build: { chunkSizeWarningLimit: 1500 },
})
