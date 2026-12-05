import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { AnalyticsEmbed } from '@/features/dashboard/components/analytics-embed'
import { DashboardView } from '@/features/dashboard/components/dashboard-view'
import { ENV } from '@/lib/env'

const DAY = /^\d{4}-\d{2}-\d{2}$/

const searchSchema = z.object({
  dari: z.string().regex(DAY).optional().catch(undefined),
  sampai: z.string().regex(DAY).optional().catch(undefined),
})

export const Route = createFileRoute('/admin/_app/')({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: 'Dashboard | Admin | The Nail Palace' }] }),
  component: AdminHome,
  ssr: false,
})

function AdminHome() {
  const { admin } = Route.useRouteContext()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <div className="space-y-14">
      <DashboardView
        adminName={admin.name}
        search={search}
        onSearchChange={(next) => void navigate({ search: next, replace: true })}
      />
      {/* Owner only, like the CSV export that feeds it. */}
      {admin.role === 'owner' && ENV.VITE_ANALYTICS_URL ? (
        <AnalyticsEmbed url={ENV.VITE_ANALYTICS_URL} />
      ) : null}
    </div>
  )
}
