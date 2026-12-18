/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BASE?: string
  readonly VITE_SITE_URL?: string
  readonly VITE_ANALYTICS_ENABLED?: string
  readonly VITE_ANALYTICS_DEBUG?: string
  readonly VITE_UMAMI_WEBSITE_ID?: string
  readonly VITE_UMAMI_SCRIPT_URL?: string
  readonly VITE_ANALYTICS_ALLOWED_HOSTS?: string
  readonly VITE_ANALYTICS_ALLOWED_BASE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
