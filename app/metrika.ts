import { sitePaths } from '#shared/sitePaths'

interface Counter {
  hit(url: string, options: { referer: string }): void
  destruct(): void
}

declare global {
  interface Window {
    Ya?: { Metrika2?: new (options: Record<string, unknown>) => Counter }
  }
}

// Only count published pages. Do not copy query strings, hashes or arbitrary 404 paths.
export function startMetrika(id: number, base: string, path: Ref<string>) {
  let counter: Counter | undefined
  let previous = ''
  function view() {
    const page = path.value.replace(/\/$/, '') || '/'
    if (!sitePaths.includes(page)) return
    const url = new URL(base + page.slice(1), location.origin).href
    if (url === previous || !window.Ya?.Metrika2) return
    counter ??= new window.Ya.Metrika2({
      id,
      defer: true,
      url,
      referrer: '',
      sendTitle: false,
      clickmap: false,
      trackLinks: false,
      webvisor: false,
      accurateTrackBounce: false,
    })
    counter.hit(url, { referer: previous })
    previous = url
  }

  const script = document.createElement('script')
  script.async = true
  script.referrerPolicy = 'no-referrer'
  script.src = `https://mc.yandex.ru/metrika/tag.js?id=${id}`
  if (window.Ya?.Metrika2) view()
  else {
    script.onload = view
    document.head.append(script)
  }
  const unwatch = watch(path, view)
  return () => {
    unwatch()
    script.onload = null
    script.remove()
    counter?.destruct()
  }
}

export function clearMetrikaStorage() {
  try {
    for (const pair of document.cookie.split(';')) {
      const key = pair.trim().split('=')[0]
      if (key?.startsWith('_ym_')) document.cookie = key + '=; Max-Age=0; Path=/'
    }
    for (const key of Object.keys(localStorage)) {
      if (/^_ym\d*_/.test(key)) localStorage.removeItem(key)
    }
  } catch {
    // The browser may block access to site data.
  }
}
