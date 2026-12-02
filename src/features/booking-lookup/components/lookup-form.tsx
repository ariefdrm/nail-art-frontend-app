import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Search } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { FormField } from '@/components/common/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { lookupSchema } from '@/features/booking-lookup/schemas'

import type { LookupValues } from '@/features/booking-lookup/schemas'

type LookupFormProps = {
  onSubmit: (values: LookupValues) => Promise<void>
  isBlocked: boolean
  /** A code chosen elsewhere on the page; `at` changes on every pick so the same code can be re-picked. */
  prefill?: { code: string; at: number } | null
}

export function LookupForm({ onSubmit, isBlocked, prefill }: LookupFormProps) {
  const form = useForm<LookupValues>({
    resolver: zodResolver(lookupSchema),
    defaultValues: { booking_code: '', phone: '' },
  })
  const { errors, isSubmitting } = form.formState
  const { setValue, setFocus } = form

  useEffect(() => {
    if (!prefill) return
    setValue('booking_code', prefill.code, { shouldValidate: true })
    setFocus('phone')
  }, [prefill, setValue, setFocus])

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="booking_code" label="Kode booking" error={errors.booking_code?.message}>
          {(control) => (
            <Input
              {...control}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="NP-20261110-A7K2"
              className="font-mono tracking-wider"
              {...form.register('booking_code')}
            />
          )}
        </FormField>
        <FormField
          id="phone"
          label="Nomor HP"
          hint="Nomor yang Anda pakai saat memesan."
          error={errors.phone?.message}
        >
          {(control) => (
            <Input
              {...control}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              {...form.register('phone')}
            />
          )}
        </FormField>
      </div>
      <Button
        type="submit"
        size="xl"
        className="w-full rounded-full"
        disabled={isSubmitting || isBlocked}
      >
        {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <Search aria-hidden />}
        {isSubmitting ? 'Mencari...' : 'Cari pesanan'}
      </Button>
    </form>
  )
}
