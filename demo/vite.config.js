import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_BASE is set only by the staging preview workflow (GitHub Pages serves the site under /Form-Tool/).
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
})
