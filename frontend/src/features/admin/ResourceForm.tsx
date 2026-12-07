import { Plus, Trash2 } from 'lucide-react'
import { Field, Input, Select, Switch, Textarea } from '@/components/ui/Field'
import { useI18n } from '@/hooks/useI18n'
import { LANGUAGES } from '@/locales'
import type { Language, LocalizedText, Spec, SpecKey } from '@/types'
import { cn } from '@/utils/cn'
import { ImageUpload } from './ImageUpload'
import type { Draft, DraftErrors, FieldDef } from './resourceSchema'

const SPEC_KEYS: SpecKey[] = [
  'standard', 'thickness', 'maxSize', 'minSize', 'uValue', 'lightTransmission', 'solarFactor', 'acousticRating',
  'impactClass', 'strength', 'interlayer', 'spacer', 'gasFill', 'edgeWork', 'material', 'finish', 'loadCapacity',
  'glassThickness', 'openingAngle', 'warranty', 'testedCycles', 'length',
]

const emptyLocalized = (): LocalizedText => ({ en: '', tr: '', ar: '' })

function LocalizedInputs({
  value,
  onChange,
  multiline,
  invalid,
}: {
  value: LocalizedText
  onChange: (value: LocalizedText) => void
  multiline?: boolean
  invalid?: boolean
}) {
  return (
    <div className="space-y-2">
      {LANGUAGES.map((language) => {
        const props = {
          value: value?.[language.code] ?? '',
          dir: language.dir,
          lang: language.code,
          'aria-label': language.label,
          'aria-invalid': invalid && language.code === 'en',
          onChange: (event: { target: { value: string } }) => onChange({ ...value, [language.code]: event.target.value }),
        }
        return (
          <div key={language.code} className="flex items-start gap-2">
            <span className="mt-2.5 w-7 shrink-0 text-[0.625rem] font-medium tracking-widest text-stone">{language.short}</span>
            {multiline ? <Textarea rows={3} className="min-h-20" {...props} /> : <Input {...props} />}
          </div>
        )
      })}
    </div>
  )
}

function LocalizedLines({ value, onChange }: { value: LocalizedText[]; onChange: (value: LocalizedText[]) => void }) {
  const lines = (lang: Language) => value.map((item) => item[lang]).join('\n')
  const update = (lang: Language, text: string) => {
    const rows = text.split('\n')
    const length = Math.max(value.length, rows.length)
    const next = Array.from({ length }, (_, index) => ({ ...(value[index] ?? emptyLocalized()), [lang]: rows[index] ?? '' }))
    onChange(next.filter((item) => item.en || item.tr || item.ar))
  }
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {LANGUAGES.map((language) => (
        <label key={language.code} className="block">
          <span className="mb-1 block text-[0.625rem] font-medium tracking-widest text-stone">{language.short}</span>
          <Textarea rows={4} dir={language.dir} value={lines(language.code)} onChange={(event) => update(language.code, event.target.value)} />
        </label>
      ))}
    </div>
  )
}

function SpecsEditor({ value, onChange }: { value: Spec[]; onChange: (value: Spec[]) => void }) {
  const { t } = useI18n()
  return (
    <div className="space-y-2">
      {value.map((spec, index) => (
        <div key={index} className="flex gap-2">
          <Select
            value={spec.key}
            onChange={(event) => onChange(value.map((s, i) => (i === index ? { ...s, key: event.target.value as SpecKey } : s)))}
            aria-label={t.specs[spec.key]}
          >
            {SPEC_KEYS.map((key) => (
              <option key={key} value={key}>
                {t.specs[key]}
              </option>
            ))}
          </Select>
          <Input
            value={spec.value}
            dir="ltr"
            onChange={(event) => onChange(value.map((s, i) => (i === index ? { ...s, value: event.target.value } : s)))}
          />
          <button
            type="button"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
            className="flex size-11 shrink-0 items-center justify-center border border-line text-stone hover:text-danger"
            aria-label={t.common.remove}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { key: 'standard', value: '' }])}
        className="flex items-center gap-2 text-xs text-steel hover:underline"
      >
        <Plus className="size-3.5" aria-hidden />
        {t.admin.common.add}
      </button>
    </div>
  )
}

interface ResourceFormProps {
  fields: FieldDef[]
  draft: Draft
  errors: DraftErrors
  onChange: (name: string, value: unknown) => void
}

export function ResourceForm({ fields, draft, errors, onChange }: ResourceFormProps) {
  const { t } = useI18n()

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {fields.map((field) => {
        const value = draft[field.name]
        const error = errors[field.name]
        const wide =
          field.wide ||
          ['localized-text', 'localized-lines', 'textarea', 'multiselect', 'images', 'specs'].includes(field.type)
        const className = cn(wide && 'sm:col-span-2')

        if (field.type === 'switch') {
          return (
            <div key={field.name} className={cn('flex items-center', className)}>
              <Switch checked={Boolean(value)} onChange={(checked) => onChange(field.name, checked)} label={field.label} />
            </div>
          )
        }

        return (
          <Field
            key={field.name}
            label={field.label + (field.required ? ' *' : '')}
            error={error}
            hint={field.hint ?? (field.type === 'numbers' ? t.admin.common.commaHint : undefined)}
            className={className}
          >
            {(props) => {
              switch (field.type) {
                case 'text':
                case 'slug':
                  return (
                    <Input
                      {...props}
                      value={String(value ?? '')}
                      dir={field.type === 'slug' ? 'ltr' : undefined}
                      onChange={(event) => onChange(field.name, field.type === 'slug' ? event.target.value.toLowerCase() : event.target.value)}
                    />
                  )
                case 'number':
                  return (
                    <Input
                      {...props}
                      type="number"
                      dir="ltr"
                      value={value === undefined || value === null ? '' : String(value)}
                      onChange={(event) => onChange(field.name, event.target.value === '' ? '' : Number(event.target.value))}
                    />
                  )
                case 'textarea':
                  return <Textarea {...props} value={String(value ?? '')} onChange={(event) => onChange(field.name, event.target.value)} />
                case 'select':
                  return (
                    <Select {...props} value={String(value ?? '')} onChange={(event) => onChange(field.name, event.target.value)}>
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  )
                case 'numbers':
                  return (
                    <Input
                      {...props}
                      dir="ltr"
                      defaultValue={(value as number[] | undefined)?.join(', ') ?? ''}
                      onChange={(event) =>
                        onChange(
                          field.name,
                          event.target.value
                            .split(/[,\s]+/)
                            .map(Number)
                            .filter((number) => Number.isFinite(number) && number > 0),
                        )
                      }
                    />
                  )
                case 'localized':
                case 'localized-text':
                  return (
                    <LocalizedInputs
                      value={(value as LocalizedText) ?? emptyLocalized()}
                      multiline={field.type === 'localized-text'}
                      invalid={Boolean(error)}
                      onChange={(next) => onChange(field.name, next)}
                    />
                  )
                case 'localized-lines':
                  return <LocalizedLines value={(value as LocalizedText[]) ?? []} onChange={(next) => onChange(field.name, next)} />
                case 'multiselect': {
                  const selected = (value as string[]) ?? []
                  return (
                    <div className="flex flex-wrap gap-2" role="group" id={props.id}>
                      {field.options?.map((option) => {
                        const active = selected.includes(option.value)
                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              onChange(field.name, active ? selected.filter((item) => item !== option.value) : [...selected, option.value])
                            }
                            className={cn(
                              'border px-2.5 py-1.5 text-xs transition-colors',
                              active ? 'border-ink bg-ink text-white' : 'border-line text-ink hover:border-ink/50',
                            )}
                          >
                            {option.label}
                          </button>
                        )
                      })}
                    </div>
                  )
                }
                case 'image':
                  return (
                    <ImageUpload
                      value={value ? [String(value)] : []}
                      invalid={Boolean(error)}
                      onChange={(images) => onChange(field.name, images[0] ?? '')}
                    />
                  )
                case 'images':
                  return <ImageUpload multiple value={(value as string[]) ?? []} invalid={Boolean(error)} onChange={(images) => onChange(field.name, images)} />
                case 'specs':
                  return <SpecsEditor value={(value as Spec[]) ?? []} onChange={(next) => onChange(field.name, next)} />
              }
            }}
          </Field>
        )
      })}
    </div>
  )
}
