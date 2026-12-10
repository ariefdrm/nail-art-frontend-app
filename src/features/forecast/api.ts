import { api } from '@/lib/api/client'

import type { BusyDaysForecast } from '@/lib/api/types'

export type BusyDaysParams = { date_from: string; date_to: string }

export async function getBusyDays(params: BusyDaysParams): Promise<BusyDaysForecast> {
  const res = await api.get<{ data: BusyDaysForecast }>('/admin/forecast/busy-days', { params })
  return res.data.data
}
