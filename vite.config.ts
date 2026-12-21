import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { seo } from './build/seo-plugin.ts'

/** Public origin, used for canonical URLs, hreflang and the sitemap. Override with SITE_URL. */
const SITE_URL = process.env.SITE_URL ?? 'https://usmarket.zwill.net'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), tailwindcss(), seo({ site: SITE_URL })],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
