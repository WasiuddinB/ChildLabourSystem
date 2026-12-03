import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

type ShellProps = {
  id: string
  label: React.ReactNode
  required?: boolean
  error?: string
  hint?: string
  className?: string
}

// Label + control + hint/error, so every field in the form looks and behaves alike.
function FieldShell({
  id,
  label,
  required,
  error,
  hint,
  className,
  children,
}: ShellProps & { children: React.ReactNode }) {
  return (
    <div className={cn('min-w-0 space-y-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {required && (
          <span aria-hidden className="text-destructive">
            {' '}
            *
          </span>
        )}
      </Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

const describedBy = (id: string, error?: string) => (error ? `${id}-error` : undefined)

export function TextField({
  id,
  label,
  required,
  error,
  hint,
  className,
  value,
  onChange,
  ...rest
}: ShellProps &
  Omit<React.ComponentProps<typeof Input>, 'id' | 'value' | 'onChange' | 'className'> & {
    value: string
    onChange: (value: string) => void
  }) {
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error)}
        {...rest}
      />
    </FieldShell>
  )
}

export function TextAreaField({
  id,
  label,
  error,
  hint,
  className,
  value,
  onChange,
  ...rest
}: ShellProps &
  Omit<React.ComponentProps<typeof Textarea>, 'id' | 'value' | 'onChange' | 'className'> & {
    value: string
    onChange: (value: string) => void
  }) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error)}
        {...rest}
      />
    </FieldShell>
  )
}

export function SelectField({
  id,
  label,
  required,
  error,
  hint,
  className,
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
}: ShellProps & {
  value: string
  onValueChange: (value: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  disabled?: boolean
}) {
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger
          id={id}
          className="w-full"
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  )
}
