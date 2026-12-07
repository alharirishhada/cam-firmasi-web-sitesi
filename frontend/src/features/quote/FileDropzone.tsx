import { FileText, Image as ImageIcon, Upload, X } from 'lucide-react'
import { useId, useRef, useState, type DragEvent } from 'react'
import { useI18n } from '@/hooks/useI18n'
import { cn } from '@/utils/cn'
import { formatFileSize } from '@/utils/format'

const MAX_FILES = 5
const MAX_SIZE = 10 * 1024 * 1024
const EXTENSIONS = ['pdf', 'dwg', 'dxf', 'jpg', 'jpeg', 'png', 'webp']

interface FileDropzoneProps {
  files: File[]
  onChange: (files: File[]) => void
}

export function FileDropzone({ files, onChange }: FileDropzoneProps) {
  const { t, f } = useI18n()
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const addFiles = (incoming: FileList | File[]) => {
    const nextErrors: string[] = []
    const accepted: File[] = []
    for (const file of Array.from(incoming)) {
      const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
      if (!EXTENSIONS.includes(extension)) nextErrors.push(f(t.quote.upload.unsupported, { name: file.name }))
      else if (file.size > MAX_SIZE) nextErrors.push(f(t.quote.upload.tooLarge, { name: file.name }))
      else if (!files.some((existing) => existing.name === file.name && existing.size === file.size)) accepted.push(file)
    }
    const combined = [...files, ...accepted]
    if (combined.length > MAX_FILES) nextErrors.push(t.quote.upload.tooMany)
    setErrors(nextErrors)
    onChange(combined.slice(0, MAX_FILES))
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files)
  }

  return (
    <div>
      <p className="text-xs font-medium tracking-wide text-ink">{t.quote.upload.label}</p>
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'mt-2 flex flex-col items-center justify-center border border-dashed px-6 py-10 text-center transition-colors',
          dragging ? 'border-steel bg-steel/5' : 'border-ink/25 bg-paper',
        )}
      >
        <Upload className="size-6 text-stone" strokeWidth={1.5} aria-hidden />
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
          <label
            htmlFor={inputId}
            className="cursor-pointer border border-ink px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-white"
          >
            {t.quote.upload.browse}
          </label>
          <span className="text-stone">{t.quote.upload.drop}</span>
        </div>
        <p className="mt-3 text-xs text-stone">{t.quote.upload.hint}</p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept={EXTENSIONS.map((extension) => `.${extension}`).join(',')}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files)
            event.target.value = ''
          }}
        />
      </div>

      {errors.length > 0 && (
        <ul className="mt-3 space-y-1" role="alert">
          {errors.map((error) => (
            <li key={error} className="text-xs text-danger">
              {error}
            </li>
          ))}
        </ul>
      )}

      {files.length > 0 && (
        <ul className="mt-4 divide-y divide-line border border-line bg-white">
          {files.map((file, index) => {
            const isImage = file.type.startsWith('image/')
            const Icon = isImage ? ImageIcon : FileText
            return (
              <li key={file.name + file.size} className="flex items-center gap-3 px-4 py-3 text-sm">
                <Icon className="size-4 shrink-0 text-steel" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-ink" dir="ltr">
                  {file.name}
                </span>
                <span className="text-xs text-stone tabular-nums">{formatFileSize(file.size)}</span>
                <button
                  type="button"
                  onClick={() => onChange(files.filter((_, fileIndex) => fileIndex !== index))}
                  className="p-1 text-stone hover:text-danger"
                  aria-label={`${t.common.remove}: ${file.name}`}
                >
                  <X className="size-4" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
