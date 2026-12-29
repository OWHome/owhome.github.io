import { extensions, moduleDownloadUrl, modulesRepo } from '#shared/extensions'
import { releasesUrl, repo } from './content'

export const pageGoals = {
  '/guide': 'guide_open',
  '/compatibility': 'compatibility_open',
  '/modules': 'modules_open',
} as const

type ClickGoal = 'download_app' | 'download_module' | 'github_click' | 'demo_expand' | 'faq_open'
export type SiteGoal = ClickGoal | (typeof pageGoals)[keyof typeof pageGoals]
export type GoalParams = Record<string, string>

// Installed only for the lifetime of the site's active counter.
let send: ((goal: ClickGoal, params: GoalParams) => void) | undefined
export function trackGoal(goal: ClickGoal, params: GoalParams) {
  send?.(goal, params)
}

function placement(link: HTMLAnchorElement) {
  if (link.closest('#site-menu')) return 'mobile_menu'
  if (link.closest('header')) return 'header'
  if (link.closest('footer')) return 'footer'
  if (link.closest('.intro')) return 'hero'
  if (link.closest('.closing')) return 'bottom'
  return 'content'
}

export function listenForGoals(
  emit: NonNullable<typeof send>,
  platform: () => string,
  currentPage: () => string,
) {
  send = emit
  function click(event: MouseEvent) {
    if (event.button !== (event.type === 'auxclick' ? 1 : 0)) return
    const link = event.target instanceof Element && event.target.closest('a')
    if (!link || link.origin !== 'https://github.com') return
    const url = link.origin + link.pathname.replace(/\/$/, '')
    const position = currentPage() === '/updates' && link.closest('main') ? 'updates' : placement(link)
    // Each outbound link has exactly one purpose. Never forward the URL or its query.
    if (url === releasesUrl) {
      emit('download_app', { platform: platform(), position })
      return
    }
    const item = extensions.find((item) => item.version && moduleDownloadUrl(item) === url)
    if (item?.version) {
      emit('download_module', {
        module: item.slug,
        version: item.version,
        position: currentPage() === '/modules' ? 'catalog' : 'details',
      })
      return
    }
    for (const root of [repo, modulesRepo]) {
      if (url === root || url.startsWith(root + '/blob/') || url.startsWith(root + '/tree/')) {
        emit('github_click', { repository: root === repo ? 'app' : 'modules', position })
        return
      }
    }
  }

  document.addEventListener('click', click, true)
  document.addEventListener('auxclick', click, true)
  return () => {
    send = undefined
    document.removeEventListener('click', click, true)
    document.removeEventListener('auxclick', click, true)
  }
}
