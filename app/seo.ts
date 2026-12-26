import { siteUrlFor } from '#shared/siteUrl'
import { faq } from './content'

export function useSiteSeo(title: string, description: string) {
  const { siteUrl, downloadUrl, version } = useRuntimeConfig().public
  const path = useRoute().path.replace(/\/$/, '') || '/'
  const pageType = ['/features', '/updates', '/modules'].includes(path)
    ? 'CollectionPage'
    : 'TechArticle'
  const url = siteUrl ? siteUrlFor(siteUrl, path) : undefined
  const image = siteUrl ? siteUrlFor(siteUrl, 'social.jpg') : undefined
  useSeoMeta({
    title,
    description,
    robots: url ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
    ogTitle: title,
    ogDescription: description,
    ogUrl: url,
    ogImage: image,
    ogSiteName: 'OWHome',
    ogType: 'website',
    ogLocale: 'ru_RU',
    twitterCard: 'summary_large_image',
    twitterImage: image,
    twitterTitle: title,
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
