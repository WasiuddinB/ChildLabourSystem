import { Badge } from '@/components/ui/badge'
import { labelText } from '@/lib/format'

export function NatureBadge({ nature }: { nature: string | null }) {
  const variant =
    nature === 'hazardous' ? 'destructive' : nature === 'general' ? 'secondary' : 'outline'
  return <Badge variant={variant}>{labelText(nature)}</Badge>
}

export function StatusBadge({ status }: { status: string | null }) {
  const variant =
    status === 'ongoing' ? 'default' : status === 'disposed' ? 'secondary' : 'outline'
  return <Badge variant={variant}>{labelText(status)}</Badge>
}
