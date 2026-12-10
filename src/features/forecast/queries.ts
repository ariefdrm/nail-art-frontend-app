import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'

import { getBusyDays } from './api'

import type { BusyDaysParams } from './api'

export const forecastKeys = {
  all: ['forecast'] as const,
  busyDays: (params: BusyDaysParams) => [...forecastKeys.all, 'busy-days', params] as const,
}

/** The forecast is a file on the server, so it changes only when that file is replaced. */
export const busyDaysOptions = (params: BusyDaysParams) =>
  queryOptions({
    queryKey: forecastKeys.busyDays(params),
    queryFn: () => getBusyDays(params),
    placeholderData: keepPreviousData,
    staleTime: 10 * 60_000,
  })

export function useBusyDaysQuery(params: BusyDaysParams) {
  return useQuery(busyDaysOptions(params))
}
