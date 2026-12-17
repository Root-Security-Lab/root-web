import { renderToString } from 'react-dom/server'
import { HelmetProvider } from 'react-helmet-async'
import { StaticRouter } from 'react-router-dom'
import App, { NotFound } from './App'
import { pageMeta, SITE_URL } from './config/siteMeta'

export { SITE_URL }
export const base = import.meta.env.BASE_URL
export const paths = Object.values(pageMeta).map(({ path }) => path)

export function renderRoute(path: string, notFound = false) {
  return renderToString(
    <HelmetProvider>
      <StaticRouter
        basename={base.replace(/\/$/, '')}
        location={base + path.replace(/^\//, '')}
      >
        {notFound ? <NotFound /> : <App />}
      </StaticRouter>
    </HelmetProvider>,
  )
}
