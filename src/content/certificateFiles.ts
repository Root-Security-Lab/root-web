export const certificateFiles = [
  'award-51mcm-2023.jpg',
  'award-51mcm-2024.jpg',
  'award-apmcm-2023.jpg',
  'award-challenge-cup.jpg',
  'award-ciscn-2026.jpg',
  'award-cumcm-2024.jpg',
  'award-gba-2024.jpg',
  'award-guochuang-2024.jpg',
  'award-huashubei-2023.jpg',
  'award-huashubei-2024.jpg',
  'award-huashubei-2025.jpg',
  'award-smartcar.jpg',
  'research-dachuang-2023-provincial.jpg',
  'research-dachuang-2024-national.jpg',
  'research-dachuang-2025-provincial.jpg',
] as const

export function certificateThumb(src: string): string {
  return certificateFiles.some((file) => src === '/media/' + file)
    ? src + '.thumb.webp'
    : src
}
