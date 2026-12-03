import { cn } from '@/lib/utils'

// The type scale, in one place. A page title is text-xl semibold with tight tracking; card titles
// come from <Card>; body text is text-sm; notes and captions are text-xs in the muted colour; big
// numbers are text-2xl semibold with tabular figures. Spacing on a page: 16px between the title and
// what follows, 24px between the sections of a screen.

/** The h1 of a page. Used alone where a page has its own header layout (the case page). */
export function PageTitle({ className, children }: { className?: string; children: React.ReactNode }) {
  return <h1 className={cn('text-xl font-semibold tracking-tight', className)}>{children}</h1>
}

/** A page title with an optional action (a button or link) at the right-hand end. */
export function PageHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  if (!action) return <PageTitle>{title}</PageTitle>
  return (
    <div className="flex items-center justify-between gap-3">
      <PageTitle>{title}</PageTitle>
      {action}
    </div>
  )
}
