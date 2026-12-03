'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserRoundIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/cases', label: 'Cases' },
  { href: '/cases/new', label: 'Add case' },
]

const linkClass = (active: boolean) =>
  cn(
    'rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground pointer-coarse:py-3',
    active && 'bg-muted font-medium text-foreground'
  )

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
    // Sticky, so the way to the other pages is always one tap away. On phones the bar
    // stays one row: the brand name is dropped and the two account actions move into a menu.
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-1 gap-y-2 px-4 py-2 pointer-coarse:py-1 sm:px-6">
        <span className="mr-4 hidden text-sm font-semibold sm:inline">Case Repository</span>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(pathname, href) ? 'page' : undefined}
            className={linkClass(isActive(pathname, href))}
          >
            {label}
          </Link>
        ))}

        {/* Wider screens: the account actions sit in the bar. */}
        <div className="ml-auto hidden items-center gap-1 sm:flex">
          <Link
            href="/account"
            aria-current={pathname === '/account' ? 'page' : undefined}
            className={linkClass(pathname === '/account')}
          >
            Change password
          </Link>
          <Button variant="ghost" size="sm" onClick={signOut}>
            Sign out
          </Button>
        </div>

        {/* Phones: the same two actions in a menu. */}
        <div className="ml-auto sm:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Account menu">
                <UserRoundIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem asChild>
                <Link href="/account">Change password</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={signOut}>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
    </header>
  )
}
