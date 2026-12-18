import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const PUBLIC_DIR = join(process.cwd(), 'public')

type Manifest = {
  name: string
  start_url: string
  display: string
  icons: { src: string; sizes: string; purpose: string }[]
  shortcuts: { url: string }[]
}

const manifest = JSON.parse(
  readFileSync(join(PUBLIC_DIR, 'manifest.webmanifest'), 'utf8'),
) as Manifest

describe('web app manifest', () => {
  it('is installable: name, start page and standalone display', () => {
    expect(manifest.name).toBe('The Nail Palace')
    expect(manifest.start_url).toBe('/')
    expect(manifest.display).toBe('standalone')
  })

  it('has a 192px icon, a 512px icon and a maskable icon, all present in public/', () => {
    const sizes = manifest.icons.map((icon) => icon.sizes)
    expect(sizes).toContain('192x192')
    expect(sizes).toContain('512x512')
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true)
    for (const icon of manifest.icons) {
      expect(existsSync(join(PUBLIC_DIR, icon.src))).toBe(true)
    }
  })

  it('has the offline page and the touch icon the service worker and iOS need', () => {
    expect(existsSync(join(PUBLIC_DIR, 'offline.html'))).toBe(true)
    expect(existsSync(join(PUBLIC_DIR, 'icons/apple-touch-icon.png'))).toBe(true)
  })
})

describe('service worker', () => {
  const worker = readFileSync(join(PUBLIC_DIR, 'sw.js'), 'utf8')

  it('only handles page navigations, never API calls', () => {
    expect(worker).toContain("event.request.mode !== 'navigate'")
    expect(worker).not.toMatch(/cache\.put|addAll/)
  })

  it('keeps the Web Push handlers', () => {
    expect(worker).toContain("addEventListener('push'")
    expect(worker).toContain("addEventListener('notificationclick'")
  })
})
