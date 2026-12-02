import { describe, expect, it } from 'vitest'

import { questionSchema } from './schemas'

describe('questionSchema', () => {
  it('tidies whitespace', () => {
    expect(questionSchema.parse('  Berapa   harga\n gel? ')).toBe('Berapa harga gel?')
  })

  it('rejects empty and whitespace-only questions', () => {
    expect(questionSchema.safeParse('').success).toBe(false)
    expect(questionSchema.safeParse(' \n ').success).toBe(false)
  })

  it('allows 500 characters and rejects 501', () => {
    expect(questionSchema.safeParse('a'.repeat(500)).success).toBe(true)
    expect(questionSchema.safeParse('a'.repeat(501)).success).toBe(false)
  })
})
