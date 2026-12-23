import siteData from './site.json'

type DirectionId = 'systems' | 'agents' | 'security'
type Direction = Omit<(typeof siteData.tech.items)[number], 'id'> & {
  id: DirectionId
}

export const site = {
  ...siteData,
  tech: {
    ...siteData.tech,
    items: siteData.tech.items as Direction[],
  },
}
