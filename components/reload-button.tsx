'use client'

import { RefreshCwIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

// For a screen whose data could not be loaded: loading the page again fetches it again.
export function ReloadButton() {
  return (
    <Button type="button" variant="outline" size="sm" onClick={() => window.location.reload()}>
      <RefreshCwIcon />
      Try again
    </Button>
  )
}
