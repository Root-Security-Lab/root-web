export function viteLocalUrl(server, path) {
  const local = server.resolvedUrls?.local[0]
  if (!local) throw new Error('Vite did not report a local URL')

  // The reported URL can omit the final slash; config.base is a directory.
  return new URL(path, new URL(server.config.base, local))
}
