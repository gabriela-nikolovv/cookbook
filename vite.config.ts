import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages serves the site under the repository name.
  // With a custom domain, change this to '/'.
  base: '/cookbook/',
  plugins: [react(), tailwindcss()],
})
