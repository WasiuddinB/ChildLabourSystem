import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

// Grey stand-ins drawn while data loads, one per screen, sized like what replaces them so the page
// does not jump when the real content arrives (the sizes were measured on the real screens at phone,
// tablet and desktop widths). They hold no data and do nothing; <Loading> in status-message.tsx
// wraps them and tells a screen reader what is loading.

const many = (n: number) => Array.from({ length: n }, (_, i) => i)

// The filter bar: on a phone one "Filters" button, from 640px up the six dropdowns.
function FilterBarSkeleton({ search = false }: { search?: boolean }) {
  return (
    <div className="space-y-3">
      {search && (
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-14" />
          <Skeleton className="h-8 pointer-coarse:h-11" />
        </div>
      )}
      <Skeleton className="h-8 pointer-coarse:h-11 sm:hidden" />
      <div className="hidden grid-cols-3 gap-3 sm:grid lg:grid-cols-6">
        {many(6).map((i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-8 pointer-coarse:h-11" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <FilterBarSkeleton />
      <Skeleton className="h-5 w-44" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {many(6).map((i) => (
          // Tiles with a two-line note are taller: the bottom row on a phone, every tile from 1024px.
          <Skeleton key={i} className={cn('h-[6.5rem] rounded-xl lg:h-[7.5rem]', i >= 4 && 'max-sm:h-[7.5rem]')} />
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Skeleton className="h-[24.5rem] rounded-xl lg:h-[22rem]" />
        <Skeleton className="h-[29rem] rounded-xl lg:h-[26.5rem]" />
        <Skeleton className="h-[66.5rem] rounded-xl lg:col-span-2 lg:h-[36.5rem]" />
      </div>
    </div>
  )
}

export function CasesSkeleton() {
  return (
    <div className="space-y-4">
      <FilterBarSkeleton search />
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-7 w-28 pointer-coarse:h-11" />
      </div>
      {/* Cards on phones, a table from 768px, as in the real list. */}
      <div className="space-y-3 md:hidden">
        {many(4).map((i) => (
          <Skeleton key={i} className="h-[9.5rem] rounded-xl" />
        ))}
      </div>
      <div className="panel hidden overflow-hidden md:block">
        <div className="h-10" />
        {many(10).map((i) => (
          <div key={i} className="flex h-14 items-center border-t px-2">
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function CaseDetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* The real back link is plain inline text on a mouse (a 24px line, no gap below it) and a 44px
          target on touch, so the stand-in is sized the same way. */}
      <div className="mb-0 flex h-6 items-center pointer-coarse:mb-6 pointer-coarse:h-11">
        <Skeleton className="h-5 w-28" />
      </div>
      <div className="space-y-1">
        <Skeleton className="h-7 w-3/5" />
        <Skeleton className="h-5 w-2/5" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-[52rem] rounded-xl sm:h-[32.5rem] lg:h-[26rem]" />
      <Skeleton className="h-72 rounded-xl" />
    </div>
  )
}

export function CaseFormSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-[83rem] rounded-xl sm:h-[55rem]" />
      <Skeleton className="h-[12.5rem] rounded-xl sm:h-[10.5rem]" />
      <div className="flex gap-3">
        <Skeleton className="h-8 w-28 pointer-coarse:h-11" />
        <Skeleton className="h-8 w-20 pointer-coarse:h-11" />
      </div>
    </div>
  )
}
