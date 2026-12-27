import { siteUrlFor } from '#shared/siteUrl'
import { faq, releasesUrl, repo } from './content'

export function useSiteSeo(title: string, description: string, heading: string) {
  const { siteUrl, version } = useRuntimeConfig().public
  const path = useRoute().path.replace(/\/$/, '') || '/'
  const pageType = ['/features', '/updates', '/modules'].includes(path)
    ? 'CollectionPage'
    : 'TechArticle'
  const url = siteUrl ? siteUrlFor(siteUrl, path) : undefined
  const section = path.split('/').pop() || 'home'
  const home = path === '/'
  const shareTitle = home ? 'Мониторинг домашней сети OpenWrt' : title
  const [cover] = home
    ? defineOgImage(
        'Home',
        { subtitle: 'Следите за домашней сетью OpenWrt' },
        { alt: 'OWHome — ' + heading },
      )
    : defineOgImage(
        'Network',
        { section, heading, light: path.startsWith('/modules/') },
        { alt: 'OWHome — ' + heading },
      )
  const image = siteUrl && cover ? new URL(cover, siteUrl).href : undefined
  useSeoMeta({
    title,
    description,
    robots: url ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
    ogTitle: shareTitle,
    ogDescription: description,
    ogUrl: url,
    ogSiteName: 'OWHome',
    ogType: 'website',
    ogLocale: 'ru_RU',
    twitterTitle: shareTitle,
    twitterDescription: description,
  })
  useHead({
    link: url ? [{ rel: 'canonical', href: url }] : [],
    script: [
      {
        type: 'application/ld+json',
        textContent: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph':
            path === '/'
              ? [
                  {
                    '@type': 'SoftwareApplication',
                    name: 'OWHome',
                    url,
                    image,
                    description,
                    softwareVersion: version,
                    operatingSystem: ['Windows 10', 'Windows 11', 'macOS 14+', 'Linux'],
                    processorRequirements: 'Windows x64, macOS Apple Silicon or Intel, Linux x64',
                    applicationCategory: 'UtilitiesApplication',
                    sameAs: repo,
                    installUrl: releasesUrl,
                    inLanguage: 'ru',
                  },
                  {
                    '@type': 'FAQPage',
                    mainEntity: faq.map(({ question, answer }) => ({
                      '@type': 'Question',
                      name: question,
                      acceptedAnswer: { '@type': 'Answer', text: answer },
                    })),
                  },
                ]
              : [
                  {
                    '@type': pageType,
                    name: title,
                    headline: title,
                    description,
                    url,
                    image,
                    inLanguage: 'ru',
                  },
                ],
        }).replaceAll('<', '\\u003c'),
      },
    ],
  })
}
