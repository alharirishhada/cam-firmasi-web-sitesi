import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useI18n } from '@/hooks/useI18n'
import { cn } from '@/utils/cn'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  /** Enables header sorting. */
  sortValue?: (row: T) => string | number
  className?: string
}

interface DataTableProps<T> {
  rows: T[]
  columns: Column<T>[]
  getKey: (row: T) => string
  onRowClick?: (row: T) => void
  loading?: boolean
  pageSize?: number
}

export function DataTable<T>({ rows, columns, getKey, onRowClick, loading, pageSize = 10 }: DataTableProps<T>) {
  const { t, f } = useI18n()
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null)
  const [page, setPage] = useState(0)

  const sortColumn = columns.find((column) => column.key === sort?.key)
  const sorted =
    sort && sortColumn?.sortValue
      ? [...rows].sort((a, b) => {
          const va = sortColumn.sortValue!(a)
          const vb = sortColumn.sortValue!(b)
          return (typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb))) * sort.dir
        })
      : rows

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const safePage = Math.min(page, pageCount - 1)
  const visible = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize)

  const toggleSort = (key: string) =>
    setSort((current) => (current?.key === key ? (current.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }))

  return (
    <div className={cn('border border-line bg-white transition-opacity', loading && 'opacity-60')}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] text-sm">
          <thead>
            <tr className="border-b border-line bg-paper text-start text-xs text-stone">
              {columns.map((column) => (
                <th key={column.key} scope="col" className={cn('px-4 py-3 text-start font-medium', column.className)}>
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      className="inline-flex items-center gap-1 hover:text-ink"
                      aria-sort={sort?.key === column.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
                    >
                      {column.header}
                      {sort?.key === column.key &&
                        (sort.dir === 1 ? <ArrowUp className="size-3" aria-hidden /> : <ArrowDown className="size-3" aria-hidden />)}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && rows.length === 0 &&
              Array.from({ length: 5 }, (_, index) => (
                <tr key={index} className="border-b border-line last:border-0">
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-4">
                      <div className="h-4 animate-pulse bg-mist" />
                    </td>
                  ))}
                </tr>
              ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center text-sm text-stone">
                  {t.admin.common.noRecords}
                </td>
              </tr>
            )}
            {visible.map((row) => (
              <tr
                key={getKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn('border-b border-line last:border-0', onRowClick && 'cursor-pointer hover:bg-paper')}
              >
                {columns.map((column) => (
                  <td key={column.key} className={cn('px-4 py-3 align-middle', column.className)}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > pageSize && (
        <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-stone">
          <span>
            {f(t.admin.common.showing, { count: visible.length, total: rows.length })}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage(safePage - 1)}
              className="p-1.5 hover:bg-mist disabled:opacity-30"
              aria-label={t.common.previous}
            >
              <ChevronLeft className="size-4 rtl:-scale-x-100" />
            </button>
            <span className="px-2 tabular-nums">
              {safePage + 1} / {pageCount}
            </span>
            <button
              type="button"
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage(safePage + 1)}
              className="p-1.5 hover:bg-mist disabled:opacity-30"
              aria-label={t.common.next}
            >
              <ChevronRight className="size-4 rtl:-scale-x-100" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function TableToolbar({
  search,
  onSearch,
  children,
}: {
  search: string
  onSearch: (value: string) => void
  children?: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <label className="relative flex-1 sm:max-w-xs">
        <span className="sr-only">{t.common.search}</span>
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-stone" aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={t.admin.common.search}
          className="field-input h-10 ps-9"
        />
      </label>
      {children}
    </div>
  )
}

export function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  const { t } = useI18n()
  return (
    <label className="flex items-center gap-2 text-xs text-stone">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="field-input h-10 w-auto min-w-36">
        <option value="">{t.admin.common.all}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
