import type { Metadata } from 'next'
import { DbStatus } from '@/components/db-status'

export const metadata: Metadata = { title: 'Dashboard' }

export default function DashboardPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <DbStatus />
      <p className="text-sm text-muted-foreground">
        Summary cards, charts and the district map arrive in a later phase.
      </p>
    </div>
  )
}
