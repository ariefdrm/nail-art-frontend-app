import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { getCategoryArtKey } from './category-art'
import { ServiceImage } from './service-image'

describe('getCategoryArtKey', () => {
  it('matches the catalog categories loosely', () => {
    expect(getCategoryArtKey('Manicure')).toBe('manicure')
    expect(getCategoryArtKey('Nail Art')).toBe('nail-art')
    expect(getCategoryArtKey('nail_art')).toBe('nail-art')
    expect(getCategoryArtKey(' Extension ')).toBe('extension')
    expect(getCategoryArtKey('Perawatan')).toBe('perawatan')
  })

  it('returns null for a category without art', () => {
    expect(getCategoryArtKey('Lainnya')).toBeNull()
  })
})

describe('ServiceImage', () => {
  it('shows the photo when the service has one', () => {
    render(
      <ServiceImage
        service={{
          name: 'Gel Polish',
          category: 'Manicure',
          image_url: 'https://example.com/a.jpg',
        }}
      />,
    )
    expect(screen.getByRole('img', { name: 'Gel Polish' })).toHaveAttribute(
      'src',
      'https://example.com/a.jpg',
    )
  })

  it('draws the category art when there is no photo', () => {
    const { container } = render(
      <ServiceImage service={{ name: 'Gel Polish', category: 'Manicure', image_url: null }} />,
    )
    expect(container.querySelector('svg[aria-hidden]')).not.toBeNull()
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('falls back to the initial for a category without art', () => {
    const { container } = render(
      <ServiceImage service={{ name: 'Waxing', category: 'Lainnya', image_url: null }} />,
    )
    expect(container.querySelector('svg')).toBeNull()
    expect(screen.getByText('W')).toBeInTheDocument()
  })

  it('shows the category art instead of a broken picture', () => {
    const { container } = render(
      <ServiceImage
        service={{
          name: 'Gel Polish',
          category: 'Manicure',
          image_url: 'https://example.com/halaman',
        }}
      />,
    )
    fireEvent.error(screen.getByRole('img', { name: 'Gel Polish' }))

    expect(screen.queryByRole('img')).toBeNull()
    expect(container.querySelector('svg[aria-hidden]')).not.toBeNull()
  })
})
