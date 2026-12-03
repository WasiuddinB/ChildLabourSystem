import type { Metadata } from 'next'
import { ChangePasswordForm } from '@/components/change-password-form'
import { PageHeader } from '@/components/page-header'

export const metadata: Metadata = { title: 'Change password' }

export default function AccountPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Change password" />
      <p className="text-sm text-muted-foreground">
        If it says you need to sign in again first, sign out, sign back in, and try once more.
      </p>
      <ChangePasswordForm />
    </div>
  )
}
