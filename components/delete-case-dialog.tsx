'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ErrorMessage } from '@/components/status-message'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { createClient } from '@/lib/supabase/client'

export function DeleteCaseDialog({
  caseId,
  childCount,
}: {
  caseId: string
  childCount: number
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onDelete() {
    setPending(true)
    setError(null)
    const { data, error } = await createClient().from('cases').delete().eq('id', caseId).select('id')
    // RLS can turn a blocked delete into "0 rows, no error", so check a row really went.
    if (error || !data?.length) {
      setError(error?.message ?? 'The case was not deleted.')
      setPending(false)
      return
    }
    setOpen(false)
    setPending(false)
    router.replace('/cases')
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setError(null)
      }}
    >
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">
          Delete
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this case?</DialogTitle>
          <DialogDescription>
            This permanently deletes the case
            {childCount > 0 ? ` and its ${childCount} child ${childCount === 1 ? 'record' : 'records'}` : ''}.
            It cannot be undone.
          </DialogDescription>
        </DialogHeader>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          {/* The one irreversible button is solid red, so it cannot be mistaken for the soft Delete that opened this. */}
          <Button
            variant="destructive"
            className="bg-destructive text-white hover:bg-destructive/90"
            onClick={onDelete}
            disabled={pending}
          >
            {pending ? 'Deleting…' : 'Delete case'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
