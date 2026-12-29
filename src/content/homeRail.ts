import { copy } from './copy'

export const homeRail = copy.homeRail

export type HomeRailId = (typeof homeRail)[number]['id']
