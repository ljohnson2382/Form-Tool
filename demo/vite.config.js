import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_BASE is set only by the staging preview workflow (GitHub Pages serves the site under /Form-Tool/).
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  // The kit is linked from the repository root, which has its own copy of React. Two copies break hooks ("useMemo of null"), so always use this app's one.
  resolve: { dedupe: ['react', 'react-dom'] },
  plugins: [react()],
})
