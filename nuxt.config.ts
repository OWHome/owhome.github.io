import tailwindcss from '@tailwindcss/vite'

import { sitePaths } from './shared/sitePaths'

const version = '0.3.5'
const origin = process.env.NUXT_SITE_URL
const baseURL = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  modules: ['@nuxt/fonts', 'nuxt-og-image'],
  site: { name: 'OWHome', url: origin },
  fonts: {
    provider: 'npm',
    families: [
      { name: 'Manrope Variable', global: true, weights: [600, 800], subsets: ['latin', 'cyrillic'] },
    ],
  },
  ogImage: {
    defaults: { width: 1200, height: 630, extension: 'jpeg', emojis: false },
    includeTwitter: true,
  },
  compatibilityDate: '2026-01-01',
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      link: [
        {
          rel: 'icon',
          href: baseURL + 'mark.svg',
          type: 'image/svg+xml',
        },
      ],
    },
  },
  runtimeConfig: {
    public: {
      siteUrl: origin ? new URL(baseURL, origin).href : '',
      downloadUrl: `https://github.com/PerchikKirill/openwrt-home/releases/download/v${version}/OpenWrt-Home-${version}-arm64.dmg`,
      version,
      interactivePreview: true,
    },
  },
  nitro: {
    prerender: { routes: [...sitePaths, '/robots.txt', '/sitemap.xml'] },
  },
})
