import { sitePaths } from '#shared/sitePaths'
import { listenForGoals, pageGoals, type GoalParams, type SiteGoal } from './siteGoals'

interface Counter {
  reachGoal(goal: SiteGoal, params: Record<string, GoalParams>): void
  hit(url: string, options: { referer: string }): void
  destruct(): void
}

declare global {
  interface Window {
    Ya?: { Metrika2?: new (options: Record<string, unknown>) => Counter }
  }
}

// Only count published pages. Do not copy query strings, hashes or arbitrary 404 paths.
export function startMetrika(id: number, base: string, path: Ref<string>, platform: Ref<string>) {
  let counter: Counter | undefined
  let previous = ''
  // Keep early actions in memory only while the tag is loading. Discard them on opt-out.
  const pending: Array<(counter: Counter) => void> = []
  function dispatch(action: (counter: Counter) => void) {
    if (counter) action(counter)
    else if (pending.length < 50) pending.push(action)
  }

  function currentPage() {
    const page = path.value.replace(/\/$/, '') || '/'
    return sitePaths.includes(page) ? page : ''
  }

  function goal(name: SiteGoal, params: GoalParams) {
    const page = currentPage()
    if (page) dispatch((c) => c.reachGoal(name, { [name]: { page, ...params } }))
  }

  const urlFor = (page: string) => new URL(base + page.slice(1), location.origin).href
  function view() {
    const page = currentPage()
    if (!page || page === previous) return
    const from = previous
    previous = page
    dispatch((c) => c.hit(urlFor(page), { referer: from ? urlFor(from) : '' }))
    const name = pageGoals[page as keyof typeof pageGoals]
    if (name) goal(name, { from: from || 'entry' })
  }

  function ready() {
    if (!window.Ya?.Metrika2 || counter) return
    counter = new window.Ya.Metrika2({
      id,
      defer: true,
      url: urlFor(currentPage() || '/'),
      referrer: '',
      sendTitle: false,
      clickmap: false,
      trackLinks: false,
      webvisor: false,
      accurateTrackBounce: false,
    })
    for (const action of pending.splice(0)) action(counter)
  }

  const stopGoals = listenForGoals(
    goal,
    () => (['intel', 'silicon', 'mac'].includes(platform.value) ? 'macos' : platform.value),
    currentPage,
  )
  const unwatch = watch(path, view, { immediate: true })
  const script = document.createElement('script')
  script.async = true
  script.referrerPolicy = 'no-referrer'
  script.src = `https://mc.yandex.ru/metrika/tag.js?id=${id}`
  if (window.Ya?.Metrika2) ready()
  else {
    script.onload = ready
    document.head.append(script)
  }
  return () => {
    stopGoals()
    pending.length = 0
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
