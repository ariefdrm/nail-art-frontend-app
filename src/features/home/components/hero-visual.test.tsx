import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithRouter } from '@/test/render-with-router'

import { HeroVisual } from './hero-visual'

describe('HeroVisual', () => {
  it('shows the studio showcase photo and quick action links', async () => {
    await renderWithRouter(<HeroVisual />)

    expect(
      screen.getByRole('img', { name: /Hasil nail art The Nail Palace Studio/ }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Slot Hari Ini Masih Tersedia/ })).toHaveAttribute(
      'href',
      '/pesan',
    )
    expect(screen.getByRole('link', { name: /Info Harga & Layanan Jelas/ })).toHaveAttribute(
      'href',
      '/layanan',
    )
  })
})
