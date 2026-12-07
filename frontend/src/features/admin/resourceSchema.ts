import type { LocalizedText } from '@/types'

export type FieldType =
  | 'text'
  | 'slug'
  | 'number'
  | 'textarea'
  | 'select'
  | 'switch'
  | 'localized'
  | 'localized-text'
  | 'localized-lines'
  | 'multiselect'
  | 'numbers'
  | 'image'
  | 'images'
  | 'specs'

export interface FieldDef {
  name: string
  label: string
  type: FieldType
  options?: { value: string; label: string }[]
  required?: boolean
  /** Spans both form columns. */
  wide?: boolean
  hint?: string
}

export type Draft = Record<string, unknown>
export type DraftErrors = Record<string, string>

/** Validates a draft against field definitions; messages come from the dictionary. */
export function validateDraft(draft: Draft, fields: FieldDef[], requiredMessage: string): DraftErrors {
  const errors: DraftErrors = {}
  for (const field of fields) {
    const value = draft[field.name]
    if (field.type === 'slug' && typeof value === 'string' && value && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
      errors[field.name] = 'a-z, 0-9, -'
      continue
    }
    if (!field.required) continue
    const empty =
      value === undefined ||
      value === null ||
      (typeof value === 'string' && !value.trim()) ||
      (Array.isArray(value) && value.length === 0) ||
      (field.type.startsWith('localized') && !Array.isArray(value) && !(value as LocalizedText).en?.trim())
    if (empty) errors[field.name] = requiredMessage
  }
  return errors
}
