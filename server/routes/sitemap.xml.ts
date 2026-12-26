import { siteUrlFor } from '#shared/siteUrl'
import { sitePaths } from '#shared/sitePaths'

export default defineEventHandler((event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const page = siteUrl
    ? sitePaths.map((path) => `<url><loc>${siteUrlFor(siteUrl, path)}</loc></url>`).join('')
    : ''
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${page}</urlset>`
})
