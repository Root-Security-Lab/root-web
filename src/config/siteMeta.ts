import { copy } from '../content/copy'

/** Production origin — override with VITE_SITE_URL when deploying. */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  'https://root-security-lab.github.io/root-web'
).replace(/\/$/, '')

export const siteMeta = {
  ...copy.seo,
  ogImage: '/brand/logo-light.webp',
  twitterCard: 'summary_large_image' as const,
}

export const pageMeta = {
  home: {
    title: siteMeta.defaultTitle,
    description: siteMeta.description,
    path: '/',
  },
  about: {
    ...copy.seo.pages.about,
    path: '/about',
  },
  tech: {
    ...copy.seo.pages.tech,
    path: '/tech',
  },
  awards: {
    ...copy.seo.pages.awards,
    path: '/awards',
  },
  activities: {
    ...copy.seo.pages.activities,
    path: '/activities',
  },
  team: {
    ...copy.seo.pages.team,
    path: '/team',
  },
  charter: {
    ...copy.seo.pages.charter,
    path: '/charter',
  },
  join: {
    ...copy.seo.pages.join,
    path: '/join',
  },
  links: {
    ...copy.seo.pages.links,
    path: '/links',
  },
} as const
