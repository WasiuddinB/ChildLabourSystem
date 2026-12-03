'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { InboxIcon, SearchXIcon } from 'lucide-react'
import { CaseCardList } from '@/components/case-card-list'
import { NatureBadge, StatusBadge } from '@/components/case-badges'
import { FilterBar } from '@/components/filter-bar'
import { EmptyState, LoadError, Loading } from '@/components/status-message'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { downloadCsv, toCsv, type CsvColumn } from '@/lib/csv'
import { applyFilters, emptyFilters, type CaseRow } from '@/lib/filters'
import { EMPTY_MARK, formatCount, formatFine } from '@/lib/format'
import { useCases } from '@/lib/use-cases'

const NO_ROWS: CaseRow[] = []

// CSV carries more than the table shows, so the export can stand in for the spreadsheet.
const exportColumns: CsvColumn<CaseRow>[] = [
  { header: 'SL', value: (r) => r.sl_no },
  { header: 'Year', value: (r) => r.case_year },
  { header: 'Case number', value: (r) => r.case_number },
  { header: 'District', value: (r) => r.district },
  { header: 'Court', value: (r) => r.court },
  { header: 'Establishment', value: (r) => r.establishment },
  { header: 'Complainant', value: (r) => r.complainant },
  { header: 'Accused', value: (r) => r.accused },
  { header: 'Sector', value: (r) => r.sector },
  { header: 'Sub-sector', value: (r) => r.sub_sector },
  { header: 'Date of notice', value: (r) => r.date_of_notice },
  { header: 'Nature', value: (r) => r.nature },
  { header: 'Status', value: (r) => r.status },
  { header: 'Disposal date', value: (r) => r.disposal_date },
  { header: 'Fine (BDT)', value: (r) => r.fine_amount },
  { header: 'Fine amount unknown', value: (r) => (r.fine_unknown ? 'Yes' : 'No') },
  { header: 'Outcome note', value: (r) => r.outcome_note },
  { header: 'Rehabilitation note', value: (r) => r.rehab_note },
  { header: 'Children', value: (r) => r.child_count },
]

export function CasesTable() {
  const data = useCases()
  const [filters, setFilters] = useState(emptyFilters)

  const rows = data.status === 'ready' ? data.rows : NO_ROWS
  const filtered = useMemo(() => applyFilters(rows, filters), [rows, filters])

  if (data.status === 'loading') return <Loading what="cases" />
  if (data.status === 'error') return <LoadError>Could not load cases: {data.message}</LoadError>

  function exportCsv() {
    // en-CA formats the local date as YYYY-MM-DD.
    const today = new Date().toLocaleDateString('en-CA')
    downloadCsv(`cases-${today}.csv`, toCsv(filtered, exportColumns))
  }

  return (
    <div className="space-y-4">
      <FilterBar rows={rows} filters={filters} onChange={setFilters} showSearch />

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Showing {formatCount(filtered.length)} of {formatCount(rows.length)} cases
        </p>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
          Export to CSV
        </Button>
      </div>

      {/* Below 768px the cases are cards, because ten columns do not fit a phone; from 768px up, the table. */}
      {filtered.length > 0 && <CaseCardList rows={filtered} />}

      {rows.length === 0 ? (
        <EmptyState
          icon={InboxIcon}
          action={
            <Link href="/cases/new" className={buttonVariants({ size: 'sm' })}>
              Add the first case
            </Link>
          }
        >
          There are no cases yet.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={SearchXIcon}
          action={
            <Button variant="outline" size="sm" onClick={() => setFilters(emptyFilters)}>
              Clear filters
            </Button>
          }
        >
          No cases match these filters.
        </EmptyState>
      ) : (
        <div className="panel hidden overflow-hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SL</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>District</TableHead>
                <TableHead>Court</TableHead>
                <TableHead>Establishment</TableHead>
                <TableHead>Sub-sector</TableHead>
                <TableHead>Nature</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Children</TableHead>
                <TableHead className="text-right">Fine (BDT)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id ?? `sl-${r.sl_no}`}>
                  <TableCell className="tabular-nums">{r.sl_no ?? EMPTY_MARK}</TableCell>
                  <TableCell className="tabular-nums">{r.case_year ?? EMPTY_MARK}</TableCell>
                  <TableCell>{r.district}</TableCell>
                  <TableCell className="min-w-40 whitespace-normal">{r.court}</TableCell>
                  <TableCell className="min-w-56 whitespace-normal">
                    {r.id ? (
                      <Link href={`/cases/${r.id}`} className="font-medium underline-offset-4 hover:underline">
                        {r.establishment || `Case ${r.sl_no ?? ''}`}
                      </Link>
                    ) : (
                      r.establishment
                    )}
                  </TableCell>
                  <TableCell className="min-w-36 whitespace-normal">{r.sub_sector ?? EMPTY_MARK}</TableCell>
                  <TableCell>
                    <NatureBadge nature={r.nature} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={r.status} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatCount(r.child_count ?? 0)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatFine(r)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
