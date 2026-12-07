import { ImagePlus, Link2, X } from 'lucide-react'
import { useId, useState, type DragEvent } from 'react'
import { Img } from '@/components/ui/Img'
import { useI18n } from '@/hooks/useI18n'
import { cn } from '@/utils/cn'

const MAX_BYTES = 1.5 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

interface ImageUploadProps {
  value: string[]
  onChange: (value: string[]) => void
  multiple?: boolean
  invalid?: boolean
}

/**
 * Image picker for admin forms. In demo mode files are stored as data URLs;
 * once the backend exists this should upload to `/uploads` and store the returned URL.
 */
export function ImageUpload({ value, onChange, multiple = false, invalid }: ImageUploadProps) {
  const { t } = useI18n()
  const inputId = useId()
  const [error, setError] = useState('')
  const [url, setUrl] = useState('')
  const [dragging, setDragging] = useState(false)

  const add = (images: string[]) => onChange(multiple ? [...value, ...images] : images.slice(0, 1))

  const handleFiles = async (files: FileList | File[]) => {
    setError('')
    const accepted: string[] = []
    for (const file of Array.from(files)) {
      if (!TYPES.includes(file.type)) {
        setError(t.admin.common.imageType)
        continue
      }
      if (file.size > MAX_BYTES) {
        setError(t.admin.common.imageTooLarge)
        continue
      }
      accepted.push(await readAsDataUrl(file))
    }
    if (accepted.length) add(accepted)
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    void handleFiles(event.dataTransfer.files)
  }

  const addUrl = () => {
    const trimmed = url.trim()
    if (!/^(https?:\/\/|\/)/.test(trimmed)) return
    add([trimmed])
    setUrl('')
  }

  const showDropzone = multiple || value.length === 0

  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <ul className={cn('grid gap-3', multiple ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-1 sm:max-w-xs')}>
          {value.map((src, index) => (
            <li key={src.slice(0, 64) + index} className="group relative">
              <Img src={src} alt="" width={400} sizes="200px" wrapperClassName={cn('border border-line', multiple ? 'aspect-square' : 'aspect-[4/3]')} />
              {index === 0 && multiple && (
                <span className="absolute start-1.5 top-1.5 bg-ink px-1.5 py-0.5 text-[0.625rem] text-white">1</span>
              )}
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                className="absolute end-1.5 top-1.5 flex size-7 items-center justify-center bg-white/95 text-ink shadow-sm hover:text-danger"
                aria-label={t.admin.common.removeImage}
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {showDropzone && (
        <div
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'flex flex-col items-center gap-2 border border-dashed px-4 py-6 text-center text-xs text-stone transition-colors',
            dragging ? 'border-steel bg-steel/5' : invalid ? 'border-danger' : 'border-ink/25 bg-paper',
          )}
        >
          <ImagePlus className="size-5" strokeWidth={1.5} aria-hidden />
          <p>
            {t.admin.common.dropImage}{' '}
            <label htmlFor={inputId} className="cursor-pointer text-steel underline underline-offset-2">
              {t.admin.common.browse}
            </label>
          </p>
          <input
            id={inputId}
            type="file"
            accept={TYPES.join(',')}
            multiple={multiple}
            className="sr-only"
            onChange={(event) => {
              if (event.target.files) void handleFiles(event.target.files)
              event.target.value = ''
            }}
          />
        </div>
      )}

      {showDropzone && (
        <div className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">{t.admin.common.imageUrl}</span>
            <Link2 className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-stone" aria-hidden />
            <input
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addUrl()
                }
              }}
              placeholder={t.admin.common.imageUrl}
              className="field-input h-9 ps-8 text-xs"
              dir="ltr"
            />
          </label>
          <button type="button" onClick={addUrl} className="border border-line px-3 text-xs text-ink hover:border-ink">
            {t.admin.common.addUrl}
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
