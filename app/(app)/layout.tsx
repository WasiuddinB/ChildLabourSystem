import { Suspense } from 'react'
import { Nav } from '@/components/nav'

// Signed-in shell. proxy.ts already redirects anonymous visitors to /login.
// Nav reads the current pathname, so it sits in a Suspense boundary (required by
// Cache Components on routes with dynamic segments like /cases/[id]).
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-[49px] border-b bg-card" />}>
        <Nav />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
        {children}
      </main>
    </>
  )
}
