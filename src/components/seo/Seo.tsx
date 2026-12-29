import { copy } from '../../content/copy'
import { Helmet } from 'react-helmet-async'
import { SITE_URL, siteMeta } from '../../config/siteMeta'
import { site } from '../../content/site'

type SeoProps = {
  title?: string
  description?: string
  path?: string
  image?: string
  noIndex?: boolean
}

export function Seo({
  title,
  description = siteMeta.description,
  path = '/',
  image = siteMeta.ogImage,
  noIndex = false,
}: SeoProps) {
  const fullTitle = title
    ? siteMeta.titleTemplate.replace('%s', title)
    : siteMeta.defaultTitle
  const canonical = `${SITE_URL}${path === '/' ? '/' : path.replace(/\/$/, '') + '/'}`
  const ogImage = image.startsWith('http') ? image : `${SITE_URL}${image}`

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: siteMeta.siteName,
      alternateName: copy.seo.alternateName,
      url: SITE_URL + '/',
      logo: `${SITE_URL}/brand/logo-light.webp`,
      parentOrganization: {
        '@type': 'CollegeOrUniversity',
        name: siteMeta.school,
        url: 'https://www.gpnu.edu.cn/',
      },
      description: siteMeta.description,
      areaServed: 'CN',
      inLanguage: copy.seo.language,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: siteMeta.siteName,
      description: siteMeta.description,
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: copy.seo.language,
    },
    {
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: fullTitle,
      description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      inLanguage: copy.seo.language,
    },
  ]

  if (path === '/about') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      url: canonical,
      name: site.about.faqTitle,
      mainEntity: site.about.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    })
  }

  if (path === '/tech') {
    graph.push({
      '@type': 'ItemList',
      '@id': `${canonical}#technology-directions`,
      url: canonical,
      name: site.tech.title,
      itemListElement: site.tech.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        description: item.body,
        url: `${canonical}#${item.id}`,
      })),
    })
  }

  if (path === '/awards') {
    graph.push({
      '@type': 'ItemList',
      '@id': `${canonical}#awards`,
      url: canonical,
      name: site.awards.title,
      itemListElement: site.awards.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        url: `${canonical}#${item.id}`,
      })),
    })
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': graph,
  }

  return (
    <Helmet>
      <html lang={copy.seo.language} />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={siteMeta.keywords.join(',')} />
      <meta
        name="robots"
        content={
          noIndex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large'
        }
      />
      <link rel="canonical" href={canonical} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteMeta.siteName} />
      <meta property="og:locale" content={siteMeta.locale} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />

      <meta name="twitter:card" content={siteMeta.twitterCard} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* GEO / AI citation helpers */}
      <meta name="author" content={`${siteMeta.school}${siteMeta.siteName}`} />
      <meta name="geo.region" content="CN-GD" />
      <meta name="geo.placename" content={copy.seo.placeName} />
      <link
        rel="alternate"
        type="text/plain"
        href={`${SITE_URL}/llms.txt`}
        title="LLM feed"
      />

      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  )
}
