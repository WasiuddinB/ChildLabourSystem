'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/cases', label: 'Cases' },
  { href: '/cases/new', label: 'Add case' },
]

// "Cases" must not light up on /cases/new, and "Dashboard" only on exactly "/".
function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  if (href === '/cases') {
    return pathname === '/cases' || (pathname.startsWith('/cases/') && pathname !== '/cases/new')
  }
  return pathname === href
}

export function Nav() {
  const pathname = usePathname()

  async function signOut() {
    await createClient().auth.signOut()
    // A full page load, not router.replace: Next keeps recently visited pages
    // mounted, and this clears every bit of the signed-out user's client state
    // (recommended in Next's "Preserving UI state" guide).
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = '/login'
  }

  return (
    <header className="border-b bg-card">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-1 gap-y-2 px-4 py-2 sm:px-6">
        <span className="mr-4 text-sm font-semibold">Case Repository</span>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(pathname, href) ? 'page' : undefined}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground',
              isActive(pathname, href) && 'bg-muted font-medium text-foreground'
            )}
          >
            {label}
          </Link>
        ))}
        <div className="ml-auto flex items-center gap-1">
          <Link
            href="/account"
            aria-current={pathname === '/account' ? 'page' : undefined}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground',
              pathname === '/account' && 'bg-muted font-medium text-foreground'
            )}
          >
            Change password
          </Link>
          <Button variant="ghost" size="sm" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </nav>
    </header>
  )
}
