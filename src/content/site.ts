import { copy, siteData } from './locales/zh-CN'
import { isAwardLevelId } from './awardLevels'

type DirectionId = 'systems' | 'agents' | 'security'
export type Direction = Omit<(typeof siteData.tech.items)[number], 'id'> & {
  id: DirectionId
}
export type ActivityLetter = { name: string; image: string }
type ContentLink = { href: string; label: string }

type ActivityItem = {
  id: string
  title: string
  body: string
  date: string | null
  endDate: string | null
  image: string | null
  alt?: string
  logo?: { src: string; alt: string; width: number; height: number }
  letters?: ActivityLetter[]
  link?: ContentLink
}
type CharterTopic = {
  chapters: number[]
  title: string
  body: string
  link?: ContentLink
}

export const site = {
  ...siteData,
  awards: {
    ...siteData.awards,
    items: siteData.awards.items.map((item) => {
      const levelId = item.level
      if (!isAwardLevelId(levelId)) {
        throw new Error(`Invalid award level for ${item.id}: ${levelId}`)
      }
      return { ...item, levelId, level: copy.awardLevels[levelId] }
    }),
  },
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
