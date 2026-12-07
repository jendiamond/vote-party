import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // Relative base so the build works on Firebase Hosting, Netlify, or GitHub Pages.
  base: './',
})
