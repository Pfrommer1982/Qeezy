export function isPublicApiPath(path: string): boolean {
  const publicPaths = ['/api/health', '/api/auth']

  return publicPaths.some((publicPath) => path === publicPath || path.startsWith(`${publicPath}/`))
}
