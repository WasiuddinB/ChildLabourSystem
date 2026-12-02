import type { Metadata } from 'next'
import { Dashboard } from '@/components/dashboard'

export const metadata: Metadata = { title: 'Dashboard' }

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <Dashboard />
    </div>
  )
}
