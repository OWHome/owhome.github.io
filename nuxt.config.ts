import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'

import { sitePaths } from './shared/sitePaths'

const version = '0.3.9'
const origin = process.env.NUXT_SITE_URL
const baseURL = process.env.NUXT_APP_BASE_URL || '/'

const isOWHome = origin?.replace(/\/$/, '') === 'https://owhome.github.io'

export default defineNuxtConfig({
  modules: ['@nuxt/fonts', 'nuxt-og-image'],
  site: { name: 'OWHome', url: origin },
  fonts: {
    provider: 'npm',
    families: [
      {
        name: 'Manrope Variable',
        global: true,
        preload: { subsets: ['latin', 'cyrillic'] },
        weights: [600, 800],
        subsets: ['latin', 'cyrillic'],
      },
    ],
  },
  ogImage: {
    defaults: { width: 1200, height: 630, extension: 'jpeg', emojis: false },
    includeTwitter: true,
  },
  compatibilityDate: '2026-01-01',
  experimental: {
    defaults: { nuxtLink: { prefetchOn: { visibility: false, interaction: true } } },
  },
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
      metrikaId: isOWHome ? '116204977' : '',
      privacyOperator: isOWHome ? 'Кирилл (PerchikKirill)' : '',
      privacyEmail: isOWHome ? 'kiriil.lapshin2022@gmail.com' : '',
      siteUrl: origin ? new URL(baseURL, origin).href : '',
      version,
      interactivePreview: true,
    },
  },
  hooks: {
    'nitro:init'(nitro) {
      // OWHome 0.3.6 and existing bookmarks use the former project Pages URL.
      if (baseURL !== '/') return
      nitro.hooks.hook('prerender:done', async () => {
        for (const path of sitePaths) {
          const dir = join(nitro.options.output.publicDir, 'website', path)
          const target = path === '/' ? '/' : `${path}/`
          await mkdir(dir, { recursive: true })
          await writeFile(
            join(dir, 'index.html'),
            `<!doctype html><html lang="ru"><meta charset="utf-8"><title>OWHome</title>
<link rel="canonical" href="${target}">
<script>location.replace("${target}" + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${target}">
<a href="${target}">Перейти на сайт OWHome</a></html>`,
          )
        }
      })
    },
  },
  nitro: {
    prerender: { routes: [...sitePaths, '/robots.txt', '/sitemap.xml'] },
  },
})
