/**
 * Small, dependency-free validation helpers. Rules return a translation key
 * (from `t.validation`) when invalid, or `null` when valid.
 */
export type ValidationKey = 'required' | 'email' | 'phone' | 'positive' | 'integer' | 'minLength' | 'minNumber' | 'maxNumber' | 'consent'

export type Rule<T> = (value: T) => ValidationKey | null

export const required: Rule<unknown> = (value) => {
  if (value === null || value === undefined) return 'required'
  if (typeof value === 'string' && value.trim() === '') return 'required'
  if (Array.isArray(value) && value.length === 0) return 'required'
  return null
}

export const email: Rule<string> = (value) =>
  !value || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? null : 'email'

export const phone: Rule<string> = (value) =>
  !value || /^\+?[0-9\s()-]{7,20}$/.test(value.trim()) ? null : 'phone'

export const positiveNumber: Rule<string> = (value) =>
  !value || (Number(value) > 0 && Number.isFinite(Number(value))) ? null : 'positive'

export const integer: Rule<string> = (value) => (!value || Number.isInteger(Number(value)) ? null : 'integer')

export const minLength =
  (min: number): Rule<string> =>
  (value) =>
    !value || value.trim().length >= min ? null : 'minLength'

export const minNumber =
  (min: number): Rule<string> =>
  (value) =>
    !value || Number(value) >= min ? null : 'minNumber'

export const maxNumber =
  (max: number): Rule<string> =>
  (value) =>
    !value || Number(value) <= max ? null : 'maxNumber'

export const checked: Rule<boolean> = (value) => (value ? null : 'consent')

export type Schema<T> = { [K in keyof T]?: Rule<T[K]>[] }
export type Errors<T> = Partial<Record<keyof T, ValidationKey>>

export function validate<T extends object>(values: T, schema: Schema<T>, fields?: (keyof T)[]): Errors<T> {
  const errors: Errors<T> = {}
  const keys = fields ?? (Object.keys(schema) as (keyof T)[])
  for (const key of keys) {
    for (const rule of schema[key] ?? []) {
      const error = rule(values[key])
      if (error) {
        errors[key] = error
        break
      }
    }
  }
  return errors
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0
