'use client'

import { Button } from '@/components/ui/button'
import { SelectField, TextField } from '@/components/form-fields'
import { GENDER_OPTIONS, type ChildValues, type FormErrors } from '@/lib/case-form'

const RELATIONS = ['father', 'mother', 'grandfather', 'grandmother', 'brother', 'sister', 'uncle', 'aunt', 'other']

type Props = {
  rows: ChildValues[]
  errors: FormErrors['children']
  onChange: (key: string, patch: Partial<ChildValues>) => void
  onAdd: () => void
  onRemove: (key: string) => void
}

export function ChildrenFields({ rows, errors, onChange, onAdd, onRemove }: Props) {
  return (
    <div className="space-y-4">
      {/* Suggestions only: the relation field accepts any text. */}
      <datalist id="guardian-relations">
        {RELATIONS.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>

      {rows.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No children recorded. Add one if the case file names a child worker.
        </p>
      )}

      {rows.map((c, i) => {
        const id = (field: string) => `child-${c.key}-${field}`
        return (
          <fieldset key={c.key} className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center justify-between gap-3">
              <legend className="text-sm font-medium">Child {i + 1}</legend>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => onRemove(c.key)}
              >
                Remove
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <TextField
                id={id('name')}
                label="Name"
                value={c.name}
                onChange={(v) => onChange(c.key, { name: v })}
              />
              <TextField
                id={id('age')}
                label="Age"
                type="number"
                inputMode="numeric"
                min={0}
                max={120}
                value={c.age}
                error={errors[c.key]?.age}
                onChange={(v) => onChange(c.key, { age: v })}
              />
              <SelectField
                id={id('gender')}
                label="Gender"
                value={c.gender}
                options={GENDER_OPTIONS}
                onValueChange={(v) => onChange(c.key, { gender: v })}
              />
              <TextField
                id={id('address')}
                label="Address"
                value={c.address}
                onChange={(v) => onChange(c.key, { address: v })}
              />
              <TextField
                id={id('guardian-name')}
                label="Guardian name"
                value={c.guardianName}
                onChange={(v) => onChange(c.key, { guardianName: v })}
              />
              <TextField
                id={id('guardian-relation')}
                label="Relation"
                list="guardian-relations"
                value={c.guardianRelation}
                onChange={(v) => onChange(c.key, { guardianRelation: v })}
              />
              <TextField
                id={id('guardian-occupation')}
                label="Guardian occupation"
                value={c.guardianOccupation}
                onChange={(v) => onChange(c.key, { guardianOccupation: v })}
              />
              <TextField
                id={id('guardian-phone')}
                label="Guardian phone"
                type="tel"
                inputMode="tel"
                value={c.guardianPhone}
                onChange={(v) => onChange(c.key, { guardianPhone: v })}
              />
            </div>
          </fieldset>
        )
      })}

      <Button type="button" variant="outline" size="sm" onClick={onAdd}>
        Add child
      </Button>
      <p className="text-xs text-muted-foreground">Rows left completely empty are not saved.</p>
    </div>
  )
}
