interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_MAX_ADVANCE_DAYS: string
  readonly VITE_ANALYTICS_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
