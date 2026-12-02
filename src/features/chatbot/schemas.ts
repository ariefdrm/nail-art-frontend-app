import { z } from 'zod'

export const QUESTION_MAX_LENGTH = 500

/** Same rule as the backend: whitespace is tidied first, then 1 to 500 characters. */
export const questionSchema = z
  .string()
  .transform((value) => value.split(/\s+/).filter(Boolean).join(' '))
  .pipe(
    z
      .string()
      .min(1, 'Tulis pertanyaan Anda dulu.')
      .max(
        QUESTION_MAX_LENGTH,
        `Pertanyaan terlalu panjang (maksimal ${QUESTION_MAX_LENGTH} karakter).`,
      ),
  )
