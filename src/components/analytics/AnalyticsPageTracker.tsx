import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { trackPageview } from '../../lib/analytics'

export function AnalyticsPageTracker() {
  const { pathname } = useLocation()

  useEffect(() => {
    // BrowserRouter has already removed the basename from its pathname.
    // Normalize the browser path once so a nested /root-web/ stays invalid.
    trackPageview(window.location.pathname)
  }, [pathname])

  return null
}
