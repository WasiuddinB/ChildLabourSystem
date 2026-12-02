import type { Metadata } from 'next'
import { ChangePasswordForm } from '@/components/change-password-form'

export const metadata: Metadata = { title: 'Change password' }

export default function AccountPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Change password</h1>
      <p className="text-sm text-muted-foreground">
        If it says you need to sign in again first, sign out, sign back in, and try once more.
      </p>
      <ChangePasswordForm />
    </div>
  )
}
