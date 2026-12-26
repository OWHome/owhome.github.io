// GitHub Pages serves each generated index.html at its directory URL.
export function siteUrlFor(base: string, path: string) {
  const relative = path.replace(/^\/+|\/+$/g, '')
  return new URL(
    relative && !relative.includes('.') ? relative + '/' : relative,
    base.replace(/\/+$/, '') + '/',
  ).href
}
