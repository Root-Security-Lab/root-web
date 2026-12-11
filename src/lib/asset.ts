/** Prefix public asset paths with Vite `base` (needed on GitHub Pages). */
export function asset(path: string): string {
  const cleaned = path.replace(/^\//, '')
  return `${import.meta.env.BASE_URL}${cleaned}`
}
