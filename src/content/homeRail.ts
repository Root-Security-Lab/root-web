export const homeRail = [
  { id: 'hero', label: '首页' },
  { id: 'spotlight', label: '亮点' },
  { id: 'portals', label: '探索' },
  { id: 'awards', label: '荣誉' },
  { id: 'links', label: '友链' },
] as const

export type HomeRailId = (typeof homeRail)[number]['id']
