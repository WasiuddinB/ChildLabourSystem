'use client'

import Link from 'next/link'
import { NatureBadge, StatusBadge } from '@/components/case-badges'
import { DeleteCaseDialog } from '@/components/delete-case-dialog'
import { PageTitle } from '@/components/page-header'
import { CaseNotFound, LoadError, Loading } from '@/components/status-message'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { sortChildren } from '@/lib/case-form'
import { EMPTY_MARK, formatDate, formatFine, labelText, phoneHref } from '@/lib/format'
import type { CaseFull } from '@/lib/case-query'
import { useCase } from '@/lib/use-case'
import { cn } from '@/lib/utils'

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm whitespace-pre-line wrap-break-word">{children || EMPTY_MARK}</dd>
    </div>
  )
}

type ChildRow = CaseFull['children'][number]

// Phone layout for the children: each child is a small card instead of a table row.
function ChildCards({ items }: { items: ChildRow[] }) {
  return (
    <ul className="space-y-3 md:hidden">
      {items.map((ch, i) => {
        const tel = phoneHref(ch.guardian_phone)
        return (
          <li key={ch.id} className="panel space-y-3 p-4">
            <p className="text-sm font-medium wrap-break-word">{ch.name || `Child ${i + 1}`}</p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              <Detail label="Age">{ch.age?.toString()}</Detail>
              <Detail label="Gender">{ch.gender ? labelText(ch.gender) : null}</Detail>
              <div className="col-span-2">
                <Detail label="Address">{ch.address}</Detail>
              </div>
              <Detail label="Guardian">{ch.guardian_name}</Detail>
              <Detail label="Relation">{ch.guardian_relation ? labelText(ch.guardian_relation) : null}</Detail>
              <Detail label="Occupation">{ch.guardian_occupation}</Detail>
              <Detail label="Phone">
                {tel ? (
                  <a
                    href={tel}
                    // On touch the padding and an equal negative margin make a 44px target without moving the text.
                    className="underline underline-offset-4 pointer-coarse:-my-3 pointer-coarse:inline-block pointer-coarse:py-3"
                  >
                    {ch.guardian_phone}
                  </a>
                ) : (
                  ch.guardian_phone
                )}
              </Detail>
            </dl>
          </li>
        )
      })}
    </ul>
  )
}

export function CaseDetail({ id }: { id: string }) {
  const { state } = useCase(id)

  if (state.status === 'loading') return <Loading what="case" />
  if (state.status === 'error') return <LoadError>Could not load the case: {state.message}</LoadError>
  if (state.status === 'notfound') return <CaseNotFound />

  const c = state.data
  const children = sortChildren(c.children)
  const hasOriginalText = Boolean(c.stage_raw) || children.some((ch) => ch.raw_child || ch.raw_family)

  return (
    <div className="space-y-6">
      <Link
        href="/cases"
        className="text-sm text-muted-foreground hover:text-foreground pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"
      >
        ← Back to cases
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <PageTitle className="wrap-break-word">{c.establishment || `Case ${c.sl_no ?? ''}`}</PageTitle>
          <p className="text-sm text-muted-foreground">
            {[c.sl_no !== null && `SL ${c.sl_no}`, c.case_year, c.districts?.name].filter(Boolean).join(' · ')}
          </p>
          <div className="flex gap-2">
            <NatureBadge nature={c.nature} />
            <StatusBadge status={c.status} />
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/cases/${id}/edit`} className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}>
            Edit
          </Link>
          <DeleteCaseDialog caseId={id} childCount={children.length} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Case details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="District">{c.districts?.name}</Detail>
            <Detail label="Court">{c.courts?.name}</Detail>
            <Detail label="Case year">{c.case_year}</Detail>
            <Detail label="Case number">{c.case_number}</Detail>
            <Detail label="Complainant">{c.complainant}</Detail>
            <Detail label="Accused">{c.accused}</Detail>
            <Detail label="Sector">{c.sectors?.name}</Detail>
            <Detail label="Sub-sector">{c.sub_sectors?.name}</Detail>
            <Detail label="Date of notice">{formatDate(c.date_of_notice)}</Detail>
            <Detail label="Nature">
              {labelText(c.nature)}
              {c.hazard_note ? ` (${c.hazard_note})` : ''}
            </Detail>
            <Detail label="Status">{labelText(c.status)}</Detail>
            <Detail label="Disposal date">{formatDate(c.disposal_date)}</Detail>
            <Detail label="Fine (BDT)">{formatFine(c)}</Detail>
            <div className="sm:col-span-2 lg:col-span-3">
              <Detail label="Outcome note">{c.outcome_note}</Detail>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <Detail label="Rehabilitation note">{c.rehab_note}</Detail>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Children ({children.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {children.length === 0 ? (
            <p className="text-sm text-muted-foreground">No children recorded for this case.</p>
          ) : (
            <>
              {/* Phones: one card per child. The eight-column table takes over from 768px. */}
              <ChildCards items={children} />
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Age</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Guardian</TableHead>
                      <TableHead>Relation</TableHead>
                      <TableHead>Occupation</TableHead>
                      <TableHead>Phone</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {children.map((ch) => (
                      <TableRow key={ch.id}>
                        <TableCell className="whitespace-normal">{ch.name ?? EMPTY_MARK}</TableCell>
                        <TableCell>{ch.age ?? EMPTY_MARK}</TableCell>
                        <TableCell>{labelText(ch.gender)}</TableCell>
                        <TableCell className="min-w-40 whitespace-normal">{ch.address ?? EMPTY_MARK}</TableCell>
                        <TableCell className="whitespace-normal">{ch.guardian_name ?? EMPTY_MARK}</TableCell>
                        <TableCell>{labelText(ch.guardian_relation)}</TableCell>
                        <TableCell className="whitespace-normal">{ch.guardian_occupation ?? EMPTY_MARK}</TableCell>
                        <TableCell>{ch.guardian_phone ?? EMPTY_MARK}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {hasOriginalText && (
        <details className="panel p-4">
          {/* On touch screens the padding is moved inside the summary so the whole row is a 44px target. */}
          <summary className="cursor-pointer text-sm font-medium pointer-coarse:-my-3 pointer-coarse:py-3">
            Original spreadsheet text
          </summary>
          <p className="mt-2 text-xs text-muted-foreground">
            Exactly as it appeared in the spreadsheet, before it was split into fields. Use it to check
            anything that looks wrong above.
          </p>
          <dl className="mt-4 space-y-4">
            {c.stage_raw && <Detail label="Status / stage">{c.stage_raw}</Detail>}
            {children.map((ch, i) =>
              ch.raw_child || ch.raw_family ? (
                <div key={ch.id} className="space-y-2 border-t pt-4">
                  <p className="text-xs font-medium">Child {i + 1}</p>
                  {ch.raw_child && <Detail label="Child">{ch.raw_child}</Detail>}
                  {ch.raw_family && <Detail label="Family">{ch.raw_family}</Detail>}
                </div>
              ) : null
            )}
          </dl>
        </details>
      )}
    </div>
  )
}
