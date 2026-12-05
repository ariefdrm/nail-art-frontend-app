import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AnalyticsEmbed } from './analytics-embed'

describe('AnalyticsEmbed', () => {
  it('frames the dashboard in embed mode and links to it in a new tab', () => {
    render(<AnalyticsEmbed url="http://analytics.test/" />)

    expect(screen.getByTitle('Dasbor analitik Data Science')).toHaveAttribute(
      'src',
      'http://analytics.test/?embed=true',
    )
    const link = screen.getByRole('link', { name: /Buka di tab baru/ })
    expect(link).toHaveAttribute('href', 'http://analytics.test/')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('says that the built-in data is dummy data', () => {
    render(<AnalyticsEmbed url="http://analytics.test/" />)
    expect(screen.getByText(/data dummy/)).toBeInTheDocument()
  })
})
