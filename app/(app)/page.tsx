import type { Metadata } from 'next'
import { Dashboard } from '@/components/dashboard'
import { PageHeader } from '@/components/page-header'

export const metadata: Metadata = { title: 'Dashboard' }

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Dashboard" />
      <Dashboard />
    </div>
  )
}
