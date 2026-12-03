'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChildrenFields } from '@/components/children-fields'
import { SelectField, TextAreaField, TextField } from '@/components/form-fields'
import { CaseNotFound, ErrorMessage, Loading } from '@/components/status-message'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  blankCase,
  blankChild,
  caseToValues,
  childToValues,
  sortChildren,
  validate,
  type CaseValues,
  type ChildValues,
  type FormErrors,
} from '@/lib/case-form'
import { NATURE_OPTIONS, NONE, STATUS_OPTIONS } from '@/lib/filters'
import { saveCase, SaveError } from '@/lib/save-case'
import { createClient } from '@/lib/supabase/client'
import { useCase } from '@/lib/use-case'
import { useLookups, type Lookups } from '@/lib/use-lookups'

const NO_ERRORS: FormErrors = { children: {} }
const NO_CHILDREN: ChildValues[] = []
const NO_IDS: string[] = []

// ---------- the two entry points ----------

export function NewCaseForm() {
  const lookups = useLookups()
  // Bumping this remounts the form blank. Next keeps the page mounted (hidden)
  // after you leave it, so without this "Add case" would reopen with the last
  // case's values still filled in.
  const [formKey, setFormKey] = useState(0)

  if (lookups.status === 'loading') return <Loading what="form" />
  if (lookups.status === 'error') return <ErrorMessage>Could not load the form: {lookups.message}</ErrorMessage>

  return (
    <CaseFormView
      key={formKey}
      lookups={lookups.data}
      caseId={null}
      initialValues={blankCase}
      initialChildren={NO_CHILDREN}
      knownChildIds={NO_IDS}
      cancelHref="/cases"
      onSaved={() => setFormKey((k) => k + 1)}
    />
  )
}

export function EditCaseForm({ id }: { id: string }) {
  const lookups = useLookups()
  const { state, invalidate } = useCase(id)

  if (lookups.status === 'loading' || state.status === 'loading') return <Loading what="case" />
  if (lookups.status === 'error') return <ErrorMessage>Could not load the form: {lookups.message}</ErrorMessage>
  if (state.status === 'error') return <ErrorMessage>Could not load the case: {state.message}</ErrorMessage>
  if (state.status === 'notfound') return <CaseNotFound />

  const children = sortChildren(state.data.children)
  return (
    <CaseFormView
      // A changed updated_at means the case was saved (here or by someone else): start from fresh data.
      key={state.data.updated_at}
      lookups={lookups.data}
      caseId={id}
      initialValues={caseToValues(state.data)}
      initialChildren={children.map(childToValues)}
      knownChildIds={children.map((c) => c.id)}
      cancelHref={`/cases/${id}`}
      onSaved={invalidate}
    />
  )
}

// ---------- the form ----------

type ViewProps = {
  lookups: Lookups
  caseId: string | null
  initialValues: CaseValues
  initialChildren: ChildValues[]
  knownChildIds: string[]
  cancelHref: string
  onSaved: () => void
}

function describeErrors(e: FormErrors) {
  const parts = [
    e.districtId && 'district',
    e.courtId && 'court',
    e.year && 'year',
    e.fineAmount && 'fine amount',
    Object.keys(e.children).length > 0 && 'child age',
  ].filter(Boolean)
  return `Please fix: ${parts.join(', ')}.`
}

function CaseFormView({
  lookups,
  caseId,
  initialValues,
  initialChildren,
  knownChildIds,
  cancelHref,
  onSaved,
}: ViewProps) {
  const router = useRouter()
  const [values, setValues] = useState(initialValues)
  const [children, setChildren] = useState(initialChildren)
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [errorTick, setErrorTick] = useState(0)
  const [saving, setSaving] = useState(false)
  // Set if the case row was created but saving its children failed: Save then
  // updates that row instead of creating a second case.
  const savedIdRef = useRef<string | null>(null)
  const errorBoxRef = useRef<HTMLDivElement>(null)

  // Once the user has tried to save, errors update live as they fix them.
  const errors = submitted ? validate(values, children).errors : NO_ERRORS

  useEffect(() => {
    if (errorTick > 0) errorBoxRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [errorTick])

  const set = <K extends keyof CaseValues>(key: K, value: CaseValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }))

  const subSectorOptions = useMemo(() => {
    const inSector = lookups.subSectors
      .filter((s) => String(s.sector_id) === values.sectorId)
      .map((s) => ({ value: String(s.id), label: s.name }))
    const options = [{ value: NONE, label: 'Unknown' }, ...inSector]
    // Keep a saved sub-sector selectable even when it belongs to a different
    // sector (the imported data has two such cases), so saving never drops it silently.
    if (values.subSectorId !== NONE && !inSector.some((o) => o.value === values.subSectorId)) {
      const current = lookups.subSectors.find((s) => String(s.id) === values.subSectorId)
      if (current) options.push({ value: String(current.id), label: `${current.name} (other sector)` })
    }
    return options
  }, [lookups.subSectors, values.sectorId, values.subSectorId])

  const fail = (message: string) => {
    setFormError(message)
    setErrorTick((t) => t + 1)
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (saving) return

    setSubmitted(true)
    const result = validate(values, children)
    if (!result.ok) {
      fail(describeErrors(result.errors))
      return
    }

    setSaving(true)
    setFormError(null)
    try {
      const id = await saveCase(createClient(), {
        caseId: savedIdRef.current ?? caseId,
        knownChildIds,
        values,
        children,
      })
      onSaved() // resets the form (new) or marks the loaded case stale (edit)
      router.push(`/cases/${id}`)
    } catch (err) {
      if (err instanceof SaveError && err.caseId) savedIdRef.current = err.caseId
      fail(err instanceof Error ? err.message : 'Something went wrong while saving.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Case</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <SelectField
            id="district"
            label="District"
            required
            placeholder="Select district"
            value={values.districtId}
            error={errors.districtId}
            options={lookups.districts.map((d) => ({ value: String(d.id), label: d.name }))}
            onValueChange={(v) => set('districtId', v)}
          />
          <SelectField
            id="court"
            label="Court"
            required
            placeholder="Select court"
            value={values.courtId}
            error={errors.courtId}
            hint="The court can be in a different district from the case."
            options={lookups.courts.map((c) => ({ value: String(c.id), label: c.name }))}
            onValueChange={(v) => set('courtId', v)}
          />
          <TextField
            id="year"
            label="Case year"
            required
            type="number"
            inputMode="numeric"
            placeholder="e.g. 2025"
            value={values.year}
            error={errors.year}
            onChange={(v) => set('year', v)}
          />
          <TextField
            id="case-number"
            label="Case number"
            value={values.caseNumber}
            onChange={(v) => set('caseNumber', v)}
          />
          <TextField
            id="complainant"
            label="Complainant"
            value={values.complainant}
            onChange={(v) => set('complainant', v)}
          />
          <TextField
            id="accused"
            label="Accused"
            value={values.accused}
            onChange={(v) => set('accused', v)}
          />
          <TextField
            id="establishment"
            label="Establishment"
            className="sm:col-span-2"
            value={values.establishment}
            onChange={(v) => set('establishment', v)}
          />
          <SelectField
            id="sector"
            label="Sector"
            value={values.sectorId}
            options={[
              { value: NONE, label: 'Unknown' },
              ...lookups.sectors.map((s) => ({ value: String(s.id), label: s.name })),
            ]}
            // Changing the sector clears the sub-sector, since it belongs to one sector.
            onValueChange={(v) => setValues((cur) => ({ ...cur, sectorId: v, subSectorId: NONE }))}
          />
          <SelectField
            id="sub-sector"
            label="Sub-sector"
            value={values.subSectorId}
            options={subSectorOptions}
            disabled={values.sectorId === NONE && values.subSectorId === NONE}
            hint={values.sectorId === NONE ? 'Choose a sector first.' : undefined}
            onValueChange={(v) => set('subSectorId', v)}
          />
          <TextField
            id="date-of-notice"
            label="Date of notice"
            type="date"
            value={values.dateOfNotice}
            onChange={(v) => set('dateOfNotice', v)}
          />
          <SelectField
            id="nature"
            label="Nature"
            value={values.nature}
            options={NATURE_OPTIONS}
            onValueChange={(v) => set('nature', v)}
          />
          <SelectField
            id="status"
            label="Status"
            value={values.status}
            options={STATUS_OPTIONS}
            onValueChange={(v) => set('status', v)}
          />
          <TextField
            id="disposal-date"
            label="Disposal date"
            type="date"
            value={values.disposalDate}
            onChange={(v) => set('disposalDate', v)}
          />
          <div className="space-y-2">
            <TextField
              id="fine"
              label="Fine amount (BDT)"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              disabled={values.fineUnknown}
              value={values.fineAmount}
              error={errors.fineAmount}
              onChange={(v) => set('fineAmount', v)}
            />
            <label className="flex items-center gap-2 text-sm pointer-coarse:min-h-11">
              <input
                type="checkbox"
                className="size-4 accent-primary pointer-coarse:size-5"
                checked={values.fineUnknown}
                onChange={(e) =>
                  setValues((cur) => ({
                    ...cur,
                    fineUnknown: e.target.checked,
                    fineAmount: e.target.checked ? '' : cur.fineAmount,
                  }))
                }
              />
              Fine amount unknown
            </label>
          </div>
          <TextAreaField
            id="outcome-note"
            label="Outcome note"
            className="sm:col-span-2"
            value={values.outcomeNote}
            onChange={(v) => set('outcomeNote', v)}
          />
          <TextAreaField
            id="rehab-note"
            label="Rehabilitation note"
            className="sm:col-span-2"
            value={values.rehabNote}
            onChange={(v) => set('rehabNote', v)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Children</CardTitle>
        </CardHeader>
        <CardContent>
          <ChildrenFields
            rows={children}
            errors={errors.children}
            onChange={(key, patch) =>
              setChildren((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)))
            }
            onAdd={() => setChildren((rows) => [...rows, blankChild()])}
            onRemove={(key) => setChildren((rows) => rows.filter((r) => r.key !== key))}
          />
        </CardContent>
      </Card>

      {formError && (
        <div ref={errorBoxRef}>
          <ErrorMessage>{formError}</ErrorMessage>
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save case'}
        </Button>
        <Link href={cancelHref} className={buttonVariants({ variant: 'outline' })}>
          Cancel
        </Link>
      </div>
    </form>
  )
}
