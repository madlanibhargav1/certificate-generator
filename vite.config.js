import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the built site works from any sub-path (GitHub Pages, Netlify, a college server...)
export default defineConfig({
  base: './',
  plugins: [react()],
})
