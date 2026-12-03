'use client'

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type TableColumn<T> = {
  header: string
  cell: (row: T) => React.ReactNode
  numeric?: boolean
}

type Props<T> = {
  title: string
  /** One plain-language sentence generated from the data. */
  caption: string
  /** Names the series when a chart has more than one. */
  legend?: { label: string; color: string }[]
  /**
   * The table twin. Every chart has one, so no value is only reachable by hovering
   * or by color. A chart that already is a table (the heat map) leaves these out
   * and the card shows no Chart/Table toggle.
   */
  columns?: TableColumn<T>[]
  rows?: T[]
  className?: string
  children: React.ReactNode
}

export function ChartCard<T>({ title, caption, legend, columns, rows, className, children }: Props<T>) {
  const body = (
    <>
      {legend && <ChartLegend items={legend} />}
      {children}
    </>
  )

  if (!columns || !rows) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{caption}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">{body}</CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <Tabs defaultValue="chart" className="gap-4">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {/* On a phone the caption runs the full width under the title, and the tabs stay beside the title. */}
          <CardDescription className="max-sm:col-span-2">{caption}</CardDescription>
          <CardAction className="max-sm:row-span-1 max-sm:row-start-1">
            <TabsList>
              <TabsTrigger value="chart">Chart</TabsTrigger>
              <TabsTrigger value="table">Table</TabsTrigger>
            </TabsList>
          </CardAction>
        </CardHeader>
        <CardContent>
          <TabsContent value="chart" className="space-y-3">
            {body}
          </TabsContent>
          <TabsContent value="table">
            <div className="max-h-80 overflow-y-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {columns.map((c) => (
                      <TableHead key={c.header} className={c.numeric ? 'text-right' : undefined}>
                        {c.header}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row, i) => (
                    <TableRow key={i}>
                      {columns.map((c) => (
                        <TableCell key={c.header} className={c.numeric ? 'text-right tabular-nums' : undefined}>
                          {c.cell(row)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  )
}

// A legend for charts with two or more series. Text stays in the normal text
// color; the swatch beside it carries the series color.
function ChartLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  )
}
