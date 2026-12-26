import { siteUrlFor } from '#shared/siteUrl'
export default defineEventHandler((event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return siteUrl
    ? `User-agent: *\nAllow: /\nSitemap: ${siteUrlFor(siteUrl, 'sitemap.xml')}\n`
    : 'User-agent: *\nDisallow: /\n'
})
