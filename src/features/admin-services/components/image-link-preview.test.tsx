import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ImageLinkPreview } from './image-link-preview'

const preview = () => screen.queryByRole('img', { name: 'Pratinjau foto layanan' })

describe('ImageLinkPreview', () => {
  it('shows nothing until there is an http link', () => {
    render(<ImageLinkPreview url="foto saya" />)
    expect(preview()).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('previews a link, and warns when it does not load as a picture', () => {
    render(<ImageLinkPreview url="https://id.pinterest.com/pin/1/" />)
    fireEvent.error(preview() as HTMLElement)

    expect(preview()).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Gambar tidak bisa dimuat')
  })

  it('tries again when the link changes', () => {
    const { rerender } = render(<ImageLinkPreview url="https://example.test/page" />)
    fireEvent.error(preview() as HTMLElement)
    rerender(<ImageLinkPreview url="https://example.test/a.jpg" />)

    expect(preview()).toHaveAttribute('src', 'https://example.test/a.jpg')
    expect(screen.queryByRole('status')).toBeNull()
  })
})
