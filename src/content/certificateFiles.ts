export const certificateFiles = [
  'award-challenge-cup.jpg',
  'award-huashubei-2025.jpg',
  'award-smartcar.jpg',
] as const

export function certificateThumb(src: string): string {
  return certificateFiles.some((file) => src === '/media/' + file)
    ? src + '.thumb.webp'
    : src
}
