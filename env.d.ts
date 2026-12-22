/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_GEO_BASE_URL?: string
  readonly VITE_GEOCODING_API_URL?: string
  readonly VITE_USE_MOCKS?: string
  readonly VITE_CORE_API_BASE_URL?: string
  readonly VITE_CORE_API_KEY?: string
  readonly VITE_GEE_API_BASE_URL?: string
  readonly VITE_GEE_API_KEY?: string
  readonly VITE_TURNSTILE_SITE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

