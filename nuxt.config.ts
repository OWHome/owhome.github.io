import tailwindcss from '@tailwindcss/vite'

import { sitePaths } from './shared/sitePaths'

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  devtools: { enabled: false },
  css: ['@fontsource-variable/manrope', '~/assets/main.css'],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      link: [
        {
          rel: 'icon',
          href: (process.env.NUXT_APP_BASE_URL || '/') + 'mark.svg',
          type: 'image/svg+xml',
        },
      ],
    },
  },
  runtimeConfig: {
    public: { siteUrl: '', downloadUrl: '', version: '0.3.3', interactivePreview: true },
  },
  nitro: {
    prerender: { routes: [...sitePaths, '/robots.txt', '/sitemap.xml'] },
  },
})
