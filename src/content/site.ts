import siteData from './site.json' with { type: 'json' }

type DirectionId = 'systems' | 'agents' | 'security'
type Direction = Omit<(typeof siteData.tech.items)[number], 'id'> & {
  id: DirectionId
}
type ActivityItem = {
  id: string
  title: string
  body: string
  date: string | null
  endDate: string | null
  image: string | null
  alt?: string
  logo?: { src: string; alt: string; width: number; height: number }
  letters?: { name: string; image: string }[]
  link?: { href: string; label: string }
}
type CharterTopic = {
  chapters: number[]
  title: string
  body: string
  link?: { href: string; label: string }
}

export const site = {
  ...siteData,
  tech: {
    ...siteData.tech,
    items: siteData.tech.items as Direction[],
  },
  activities: {
    ...siteData.activities,
    items: siteData.activities.items as ActivityItem[],
  },
  charter: {
    ...siteData.charter,
    topics: siteData.charter.topics as CharterTopic[],
  },
}
