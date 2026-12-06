import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // The kit is linked from the repository root, which has its own copy of React. Two copies break hooks ("useMemo of null"), so always use this app's one.
  resolve: { dedupe: ['react', 'react-dom'] },
  plugins: [react()],
})
