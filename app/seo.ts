import { siteUrlFor } from '#shared/siteUrl'
import { faq } from './content'

export function useSiteSeo(title: string, description: string, heading: string) {
  const { siteUrl, downloadUrl, version } = useRuntimeConfig().public
  const path = useRoute().path.replace(/\/$/, '') || '/'
  const pageType = ['/features', '/updates', '/modules'].includes(path)
    ? 'CollectionPage'
    : 'TechArticle'
  const url = siteUrl ? siteUrlFor(siteUrl, path) : undefined
  const section = path.split('/').pop() || 'home'
  const home = path === '/'
  const shareTitle = home ? 'OWHome — OpenWrt на вашем Mac' : title
  const shareDescription = home
    ? 'Узнайте, кто подключён к Wi-Fi и куда уходит трафик. Попробуйте OWHome с виртуальным роутером прямо в браузере.'
    : description
  const [cover] = home
    ? defineOgImage(
        'Home',
        { subtitle: 'Следите за сетью OpenWrt прямо с Mac' },
        { alt: 'OWHome — ' + heading + '. Обзор сети на Mac.' },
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
    ogDescription: shareDescription,
    ogUrl: url,
    ogSiteName: 'OWHome',
    ogType: 'website',
    ogLocale: 'ru_RU',
    twitterTitle: shareTitle,
    twitterDescription: shareDescription,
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
                    operatingSystem: 'macOS 14+',
                    processorRequirements: 'Apple Silicon',
                    applicationCategory: 'UtilitiesApplication',
                    downloadUrl: downloadUrl || undefined,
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
