import levelOrder from './awardLevels.json'

export type AwardLevelId = keyof typeof levelOrder

export function isAwardLevelId(value: string): value is AwardLevelId {
  return Object.hasOwn(levelOrder, value)
}

export const awardLevelIds = Object.keys(levelOrder)
  .filter(isAwardLevelId)
  .sort((a, b) => levelOrder[a] - levelOrder[b])
