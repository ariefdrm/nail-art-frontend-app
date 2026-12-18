import { useEffect } from 'react'

/**
 * Registers the service worker (`public/sw.js`) so the installed app can show its offline page.
 * Production only: in dev a worker would get in the way of hot reload. The same worker also
 * handles Web Push; registering the same URL again is harmless.
 */
export function PwaRegister() {
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Not installable or blocked (private mode, no HTTPS): the site works the same without it.
    })
  }, [])

  return null
}
