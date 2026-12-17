import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter basename={basename}>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
)

if (root.hasAttribute('data-prerendered')) {
  hydrateRoot(root, app)
} else {
  document.head
    .querySelectorAll('[data-shell-meta]')
    .forEach((tag) => tag.remove())
  createRoot(root).render(app)
}
