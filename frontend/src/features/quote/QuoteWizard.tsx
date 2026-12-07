import { AnimatePresence, motion } from 'framer-motion'
import { Check, CheckCircle2, ClipboardList, Pencil } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Img } from '@/components/ui/Img'
import { optionText } from '@/features/catalog/optionLabels'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { useQuoteList } from '@/hooks/useQuoteList'
import { useSiteData } from '@/hooks/useSiteData'
import { accessoriesApi, productsApi } from '@/services/catalogService'
import { categoriesApi } from '@/services/contentService'
import { quotesApi } from '@/services/inboxService'
import { catalogItemPath, paths } from '@/routes/paths'
import type { InstallationOption, QuoteRequestInput } from '@/types'
import { cn } from '@/utils/cn'
import {
  checked,
  email,
  hasErrors,
  integer,
  maxNumber,
  minNumber,
  phone,
  positiveNumber,
  required,
  validate,
  type Errors,
  type Schema,
} from '@/utils/validation'
import { FileDropzone } from './FileDropzone'

type StepKey = 'glass' | 'dimensions' | 'installation' | 'contact' | 'review'
type FormValues = Omit<QuoteRequestInput, 'attachments' | 'items'>

const STEPS: StepKey[] = ['glass', 'dimensions', 'installation', 'contact', 'review']
const NOT_SURE = 'not-sure'
const EDGES = ['flat-polished', 'pencil', 'bevelled', 'mitred', 'seamed']
const INSTALLATION: InstallationOption[] = ['supply', 'install', 'survey']
const TIMELINES = ['asap', 'month', 'quarter', 'planning'] as const
const CONTACT_METHODS = ['email', 'phone', 'whatsapp'] as const

const INITIAL: FormValues = {
  glassType: '',
  thickness: '',
  color: '',
  finish: '',
  edge: 'flat-polished',
  width: '',
  height: '',
  quantity: '1',
  installation: '',
  city: '',
  timeline: '',
  notes: '',
  name: '',
  company: '',
  email: '',
  phone: '',
  contactMethod: 'email',
  consent: false,
}

const STEP_FIELDS: Record<StepKey, (keyof FormValues)[]> = {
  glass: ['glassType', 'thickness', 'color', 'finish', 'edge'],
  dimensions: ['width', 'height', 'quantity'],
  installation: ['installation', 'city'],
  contact: ['name', 'email', 'phone', 'consent'],
  review: [],
}

const schema: Schema<FormValues> = {
  glassType: [required],
  thickness: [required],
  color: [required],
  finish: [required],
  edge: [required],
  width: [required, positiveNumber, minNumber(100), maxNumber(6000)],
  height: [required, positiveNumber, minNumber(100), maxNumber(6000)],
  quantity: [required, positiveNumber, integer, maxNumber(9999)],
  installation: [required],
  name: [required],
  email: [required, email],
  phone: [required, phone],
  consent: [checked],
}

function validateStep(values: FormValues, step: StepKey): Errors<FormValues> {
  const errors = validate(values, schema, STEP_FIELDS[step])
  // Location is only needed when our team has to visit the site.
  if (step === 'installation' && values.installation && values.installation !== 'supply' && !values.city.trim()) {
    errors.city = 'required'
  }
  return errors
}

const unique = <T,>(items: T[]) => [...new Set(items)]

async function loadOptions() {
  const [categories, products, accessories] = await Promise.all([
    categoriesApi.byKind('product'),
    productsApi.list(),
    accessoriesApi.list(),
  ])
  return {
    categories: categories.filter((category) => category.slug !== 'accessories'),
    products: products.filter((product) => product.status === 'published'),
    accessories,
  }
}

export function QuoteWizard() {
  const { t, l, f } = useI18n()
  const { settings } = useSiteData()
  const quoteList = useQuoteList()
  const [params] = useSearchParams()
  const topRef = useRef<HTMLDivElement>(null)

  const [values, setValues] = useState<FormValues>(INITIAL)
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<Errors<FormValues>>({})
  const [stepIndex, setStepIndex] = useState(0)
  const [furthest, setFurthest] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(false)
  const [result, setResult] = useState<{ reference: string; name: string } | null>(null)

  const { data } = useAsync(loadOptions, [])
  const step = STEPS[stepIndex]

  // Prefill from "Request a quote" links on product pages (?product=slug), once options are loaded.
  const [prefilled, setPrefilled] = useState(false)
  if (data && !prefilled) {
    setPrefilled(true)
    const product = data.products.find((item) => item.slug === params.get('product'))
    if (product) {
      setValues((current) => ({
        ...current,
        glassType: product.category,
        thickness: String(product.thicknesses[0] ?? ''),
        color: product.colors[0] ?? '',
        finish: product.finishes[0] ?? '',
        notes: `${l(product.name)} (${product.sku})`,
      }))
    }
  }

  // Accessories are priced per item, so they join the quote list rather than the glass specification.
  const accessorySlug = params.get('accessory')
  const accessory = data?.accessories.find((item) => item.slug === accessorySlug)
  const { add: addToList, has: inList } = quoteList
  useEffect(() => {
    if (accessory && !inList(accessory.slug)) addToList(accessory)
  }, [accessory, addToList, inList])

  const scoped = (data?.products ?? []).filter(
    (product) => !values.glassType || values.glassType === NOT_SURE || product.category === values.glassType,
  )
  const thicknessOptions = unique(scoped.flatMap((product) => product.thicknesses)).sort((a, b) => a - b)
  const colorOptions = unique(scoped.flatMap((product) => product.colors))
  const finishOptions = unique(scoped.flatMap((product) => product.finishes))

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => {
      const next = { ...current, [key]: value }
      if (key === 'glassType') {
        // Drop selections that the newly chosen glass type does not offer.
        const pool = (data?.products ?? []).filter((p) => value === NOT_SURE || p.category === value)
        if (next.thickness !== NOT_SURE && !pool.some((p) => p.thicknesses.map(String).includes(next.thickness))) next.thickness = ''
        if (next.color !== NOT_SURE && !pool.some((p) => p.colors.includes(next.color))) next.color = ''
        if (next.finish !== NOT_SURE && !pool.some((p) => p.finishes.includes(next.finish))) next.finish = ''
      }
      return next
    })
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const scrollToTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const goTo = (index: number) => {
    setStepIndex(index)
    setErrors({})
    scrollToTop()
  }

  const next = () => {
    const stepErrors = validateStep(values, step)
    setErrors(stepErrors)
    if (hasErrors(stepErrors)) {
      const first = Object.keys(stepErrors)[0]
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus())
      return
    }
    const nextIndex = stepIndex + 1
    setFurthest((value) => Math.max(value, nextIndex))
    goTo(nextIndex)
  }

  const submit = async () => {
    // Re-validate everything in case earlier steps were edited.
    for (const [index, key] of STEPS.entries()) {
      if (hasErrors(validateStep(values, key))) {
        goTo(index)
        setErrors(validateStep(values, key))
        return
      }
    }
    setSubmitting(true)
    setSubmitError(false)
    try {
      const request = await quotesApi.submit(
        {
          ...values,
          attachments: files.map((file) => ({ name: file.name, size: file.size, type: file.type })),
          items: quoteList.items,
        },
        files,
      )
      setResult({ reference: request.reference, name: values.name.split(' ')[0] })
      quoteList.clear()
      scrollToTop()
    } catch {
      setSubmitError(true)
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setValues(INITIAL)
    setFiles([])
    setResult(null)
    setStepIndex(0)
    setFurthest(0)
  }

  const error = (key: keyof FormValues) => (errors[key] ? t.validation[errors[key]] : undefined)

  // Human-readable values for the review step and sidebar.
  const display = {
    glassType:
      values.glassType === NOT_SURE
        ? t.quote.fields.notSure
        : l(data?.categories.find((category) => category.slug === values.glassType)?.name),
    thickness: values.thickness === NOT_SURE ? t.quote.fields.notSure : values.thickness && `${values.thickness} ${t.common.mm}`,
    color: values.color === NOT_SURE ? t.quote.fields.notSure : values.color && optionText(t, 'colors', values.color),
    finish: values.finish === NOT_SURE ? t.quote.fields.notSure : values.finish && optionText(t, 'finishes', values.finish),
    edge: values.edge && optionText(t, 'edges', values.edge),
    size: values.width && values.height ? `${values.width} × ${values.height} ${t.common.mm}` : '',
    installation: values.installation ? t.quote.installation[values.installation].title : '',
    timeline: values.timeline ? t.quote.timeline[values.timeline as (typeof TIMELINES)[number]] : '',
  }
  // Dimensions are in millimetres; hide the total until it is at least 0.01 m² rather than showing "0.00".
  const areaM2 = (Number(values.width) * Number(values.height) * Number(values.quantity)) / 1_000_000
  const area = Number.isFinite(areaM2) && areaM2 >= 0.005 ? areaM2.toFixed(2) : ''

  if (result) {
    return (
      <div ref={topRef} className="container-x scroll-mt-24 py-20 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-2xl border border-line bg-white p-8 text-center sm:p-14"
          role="status"
        >
          <CheckCircle2 className="mx-auto size-12 text-steel" strokeWidth={1.25} aria-hidden />
          <h2 className="mt-6 text-4xl font-light">{t.quote.success.title}</h2>
          <p className="mt-4 text-stone">{f(t.quote.success.body, { name: result.name })}</p>
          <div className="mx-auto mt-8 inline-flex flex-col border border-line px-8 py-4">
            <span className="eyebrow">{t.quote.success.reference}</span>
            <span className="mt-1 text-2xl tracking-wider text-ink tabular-nums" dir="ltr">
              {result.reference}
            </span>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button to={paths.home} variant="outline">
              {t.quote.success.home}
            </Button>
            <Button onClick={reset}>{t.quote.success.another}</Button>
          </div>
        </motion.div>
      </div>
    )
  }

  const optionSelect = (key: 'thickness' | 'color' | 'finish', label: string, options: (string | number)[], render: (value: string) => string) => (
    <Field label={label} error={error(key)}>
      {(props) => (
        <Select {...props} name={key} value={values[key]} onChange={(event) => set(key, event.target.value)}>
          <option value="">{t.quote.fields.select}</option>
          {options.map((option) => (
            <option key={option} value={String(option)}>
              {render(String(option))}
            </option>
          ))}
          <option value={NOT_SURE}>{t.quote.fields.notSure}</option>
        </Select>
      )}
    </Field>
  )

  return (
    <div ref={topRef} className="container-x scroll-mt-24 py-12 lg:py-16">
      {/* Progress */}
      <nav aria-label={t.common.step} className="border-b border-line pb-6">
        <ol className="grid grid-cols-5 gap-2">
          {STEPS.map((key, index) => {
            const done = index < stepIndex || (index <= furthest && index !== stepIndex)
            const current = index === stepIndex
            const reachable = index <= furthest
            return (
              <li key={key}>
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => goTo(index)}
                  aria-current={current ? 'step' : undefined}
                  className="group flex w-full flex-col items-start gap-3 text-start disabled:cursor-not-allowed"
                >
                  <span className={cn('h-0.5 w-full transition-colors duration-500', index <= stepIndex ? 'bg-ink' : 'bg-line')} />
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        'flex size-6 shrink-0 items-center justify-center text-[0.6875rem] tabular-nums transition-colors',
                        current ? 'bg-ink text-white' : done ? 'bg-steel text-white' : 'border border-line text-stone',
                      )}
                    >
                      {done && !current ? <Check className="size-3.5" aria-hidden /> : index + 1}
                    </span>
                    <span className={cn('hidden text-xs sm:inline', current ? 'text-ink' : 'text-stone')}>{t.quote.steps[key]}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <p className="mt-4 text-xs text-stone sm:hidden">
          {t.common.step} {stepIndex + 1} {t.common.of} {STEPS.length} — {t.quote.steps[step]}
        </p>
      </nav>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.section
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3 }}
              className="border border-line bg-white p-6 sm:p-10"
              aria-labelledby="step-title"
            >
              <p className="eyebrow">
                {t.common.step} {stepIndex + 1} {t.common.of} {STEPS.length}
              </p>
              <h2 id="step-title" className="mt-3 text-3xl font-light">
                {t.quote.stepTitles[step]}
              </h2>

              <div className="mt-8">
                {step === 'glass' && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label={t.quote.fields.glassType} error={error('glassType')} className="sm:col-span-2">
                      {(props) => (
                        <Select {...props} name="glassType" value={values.glassType} onChange={(e) => set('glassType', e.target.value)}>
                          <option value="">{t.quote.fields.select}</option>
                          {data?.categories.map((category) => (
                            <option key={category.slug} value={category.slug}>
                              {l(category.name)}
                            </option>
                          ))}
                          <option value={NOT_SURE}>{t.quote.fields.notSure}</option>
                        </Select>
                      )}
                    </Field>
                    {optionSelect('thickness', t.quote.fields.thickness, thicknessOptions, (v) => `${v} ${t.common.mm}`)}
                    {optionSelect('color', t.quote.fields.color, colorOptions, (v) => optionText(t, 'colors', v))}
                    {optionSelect('finish', t.quote.fields.finish, finishOptions, (v) => optionText(t, 'finishes', v))}
                    <Field label={t.quote.fields.edge} error={error('edge')}>
                      {(props) => (
                        <Select {...props} name="edge" value={values.edge} onChange={(e) => set('edge', e.target.value)}>
                          {EDGES.map((edge) => (
                            <option key={edge} value={edge}>
                              {optionText(t, 'edges', edge)}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>
                  </div>
                )}

                {step === 'dimensions' && (
                  <div className="grid gap-5 sm:grid-cols-3">
                    {(['width', 'height', 'quantity'] as const).map((key) => (
                      <Field key={key} label={t.quote.fields[key]} error={error(key)}>
                        {(props) => (
                          <Input
                            {...props}
                            name={key}
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={key === 'quantity' ? 9999 : 6000}
                            dir="ltr"
                            value={values[key]}
                            onChange={(e) => set(key, e.target.value)}
                          />
                        )}
                      </Field>
                    ))}
                    <div className="flex items-center justify-between border border-line bg-paper px-5 py-4 sm:col-span-3">
                      <span className="text-sm text-stone">{t.quote.fields.area}</span>
                      <span className="text-2xl font-light tabular-nums" dir="ltr">
                        {area ? f(t.quote.areaValue, { value: area }) : '—'}
                      </span>
                    </div>
                    {quoteList.items.length > 0 && (
                      <div className="sm:col-span-3">
                        <p className="eyebrow">{t.quote.listItems}</p>
                        <p className="mt-1 text-xs text-stone">{t.quote.listItemsHint}</p>
                        <ul className="mt-3 divide-y divide-line border border-line">
                          {quoteList.items.map((item) => (
                            <li key={item.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                              <ClipboardList className="size-4 text-steel" aria-hidden />
                              <span className="flex-1">{l(item.name)}</span>
                              <span className="text-stone tabular-nums">× {item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {step === 'installation' && (
                  <div className="space-y-8">
                    <fieldset>
                      <legend className="text-xs font-medium tracking-wide text-ink">{t.quote.fields.installation}</legend>
                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        {INSTALLATION.map((option) => (
                          <label
                            key={option}
                            className={cn(
                              'flex cursor-pointer flex-col gap-2 border p-5 transition-colors',
                              values.installation === option ? 'border-ink bg-paper' : 'border-line hover:border-ink/40',
                            )}
                          >
                            <span className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="installation"
                                value={option}
                                checked={values.installation === option}
                                onChange={() => set('installation', option)}
                                className="accent-steel"
                              />
                              <span className="text-sm font-medium text-ink">{t.quote.installation[option].title}</span>
                            </span>
                            <span className="text-xs leading-relaxed text-stone">{t.quote.installation[option].body}</span>
                          </label>
                        ))}
                      </div>
                      {error('installation') && (
                        <p className="mt-2 text-xs text-danger" role="alert">
                          {error('installation')}
                        </p>
                      )}
                    </fieldset>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        label={t.quote.fields.city}
                        error={error('city')}
                        optionalLabel={values.installation === 'supply' ? t.common.optional : undefined}
                      >
                        {(props) => (
                          <Input {...props} name="city" autoComplete="address-level2" value={values.city} onChange={(e) => set('city', e.target.value)} />
                        )}
                      </Field>
                      <Field label={t.quote.fields.timeline} optionalLabel={t.common.optional}>
                        {(props) => (
                          <Select {...props} name="timeline" value={values.timeline} onChange={(e) => set('timeline', e.target.value)}>
                            <option value="">{t.quote.fields.select}</option>
                            {TIMELINES.map((timeline) => (
                              <option key={timeline} value={timeline}>
                                {t.quote.timeline[timeline]}
                              </option>
                            ))}
                          </Select>
                        )}
                      </Field>
                      <Field label={t.quote.fields.notes} optionalLabel={t.common.optional} className="sm:col-span-2">
                        {(props) => (
                          <Textarea
                            {...props}
                            name="notes"
                            rows={4}
                            placeholder={t.quote.fields.notesPlaceholder}
                            value={values.notes}
                            onChange={(e) => set('notes', e.target.value)}
                          />
                        )}
                      </Field>
                    </div>
                    <FileDropzone files={files} onChange={setFiles} />
                  </div>
                )}

                {step === 'contact' && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label={t.quote.fields.name} error={error('name')}>
                      {(props) => <Input {...props} name="name" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} />}
                    </Field>
                    <Field label={t.quote.fields.company} optionalLabel={t.common.optional}>
                      {(props) => (
                        <Input {...props} name="company" autoComplete="organization" value={values.company} onChange={(e) => set('company', e.target.value)} />
                      )}
                    </Field>
                    <Field label={t.quote.fields.email} error={error('email')}>
                      {(props) => (
                        <Input {...props} name="email" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} />
                      )}
                    </Field>
                    <Field label={t.quote.fields.phone} error={error('phone')}>
                      {(props) => (
                        <Input
                          {...props}
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          dir="ltr"
                          value={values.phone}
                          onChange={(e) => set('phone', e.target.value)}
                        />
                      )}
                    </Field>
                    <fieldset className="sm:col-span-2">
                      <legend className="text-xs font-medium tracking-wide text-ink">{t.quote.fields.contactMethod}</legend>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {CONTACT_METHODS.map((method) => (
                          <label
                            key={method}
                            className={cn(
                              'flex cursor-pointer items-center gap-2 border px-4 py-2.5 text-sm transition-colors',
                              values.contactMethod === method ? 'border-ink bg-ink text-white' : 'border-line text-ink hover:border-ink/40',
                            )}
                          >
                            <input
                              type="radio"
                              name="contactMethod"
                              value={method}
                              checked={values.contactMethod === method}
                              onChange={() => set('contactMethod', method)}
                              className="sr-only"
                            />
                            {t.quote.contactMethods[method]}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <Checkbox
                      className="sm:col-span-2"
                      name="consent"
                      checked={values.consent}
                      onChange={(e) => set('consent', e.target.checked)}
                      label={t.quote.consent}
                      error={error('consent')}
                    />
                  </div>
                )}

                {step === 'review' && (
                  <div className="space-y-8">
                    <ReviewBlock title={t.quote.stepTitles.glass} onEdit={() => goTo(0)} editLabel={t.quote.review.edit}>
                      <ReviewRow label={t.quote.fields.glassType} value={display.glassType} />
                      <ReviewRow label={t.quote.fields.thickness} value={display.thickness} />
                      <ReviewRow label={t.quote.fields.color} value={display.color} />
                      <ReviewRow label={t.quote.fields.finish} value={display.finish} />
                      <ReviewRow label={t.quote.fields.edge} value={display.edge} />
                    </ReviewBlock>
                    <ReviewBlock title={t.quote.stepTitles.dimensions} onEdit={() => goTo(1)} editLabel={t.quote.review.edit}>
                      <ReviewRow label={`${t.quote.fields.width} × ${t.quote.fields.height}`} value={display.size} ltr />
                      <ReviewRow label={t.quote.fields.quantity} value={values.quantity} />
                      <ReviewRow label={t.quote.fields.area} value={area ? f(t.quote.areaValue, { value: area }) : ''} ltr />
                    </ReviewBlock>
                    <ReviewBlock title={t.quote.stepTitles.installation} onEdit={() => goTo(2)} editLabel={t.quote.review.edit}>
                      <ReviewRow label={t.quote.fields.installation} value={display.installation} />
                      <ReviewRow label={t.quote.fields.city} value={values.city} />
                      <ReviewRow label={t.quote.fields.timeline} value={display.timeline} />
                      <ReviewRow label={t.quote.fields.notes} value={values.notes} />
                      <ReviewRow
                        label={t.quote.upload.label}
                        value={files.length ? files.map((file) => file.name).join(', ') : t.quote.review.noFiles}
                      />
                    </ReviewBlock>
                    <ReviewBlock title={t.quote.stepTitles.contact} onEdit={() => goTo(3)} editLabel={t.quote.review.edit}>
                      <ReviewRow label={t.quote.fields.name} value={values.name} />
                      <ReviewRow label={t.quote.fields.company} value={values.company} />
                      <ReviewRow label={t.quote.fields.email} value={values.email} />
                      <ReviewRow label={t.quote.fields.phone} value={values.phone} ltr />
                      <ReviewRow label={t.quote.fields.contactMethod} value={t.quote.contactMethods[values.contactMethod]} />
                    </ReviewBlock>
                    {quoteList.items.length > 0 && (
                      <ReviewBlock title={t.quote.listItems}>
                        {quoteList.items.map((item) => (
                          <ReviewRow key={item.id} label={l(item.name)} value={`× ${item.quantity}${item.note ? ` — ${item.note}` : ''}`} />
                        ))}
                      </ReviewBlock>
                    )}
                    {submitError && (
                      <p className="border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">
                        {t.quote.submitError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
                {stepIndex > 0 ? (
                  <Button variant="ghost" onClick={() => goTo(stepIndex - 1)}>
                    {t.common.back}
                  </Button>
                ) : (
                  <span />
                )}
                {step === 'review' ? (
                  <Button size="lg" onClick={submit} loading={submitting} arrow>
                    {submitting ? t.quote.submitting : t.quote.submit}
                  </Button>
                ) : (
                  <Button size="lg" onClick={next} arrow>
                    {t.common.next}
                  </Button>
                )}
              </div>
            </motion.section>
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-4">
          <div className="space-y-4 lg:sticky lg:top-28">
            <div className="border border-line bg-white p-6">
              <p className="eyebrow">{t.quote.steps.review}</p>
              <dl className="mt-4 space-y-3 text-sm">
                {[
                  [t.quote.fields.glassType, display.glassType],
                  [t.quote.fields.thickness, display.thickness],
                  [t.quote.fields.color, display.color],
                  [t.quote.fields.finish, display.finish],
                  [t.quote.fields.area, area ? f(t.quote.areaValue, { value: area }) : ''],
                  [t.quote.fields.installation, display.installation],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-stone">{label}</dt>
                    <dd className="text-end text-ink">{value || '—'}</dd>
                  </div>
                ))}
              </dl>
              {quoteList.items.length > 0 && (
                <div className="mt-5 border-t border-line pt-4">
                  <p className="text-xs text-stone">{t.quote.listItems}</p>
                  <ul className="mt-3 space-y-2">
                    {quoteList.items.slice(0, 4).map((item) => (
                      <li key={item.id} className="flex items-center gap-3 text-sm">
                        <Img src={item.image} alt="" width={120} sizes="40px" wrapperClassName="size-10 shrink-0" />
                        <Link to={catalogItemPath(item)} className="flex-1 truncate hover:text-steel">
                          {l(item.name)}
                        </Link>
                        <span className="text-stone tabular-nums">× {item.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="bg-ink p-6 text-sm text-white/70">
              <p>{t.product.pricingNote}</p>
              <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="mt-4 block text-white hover:underline" dir="ltr">
                {settings.phone}
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function ReviewBlock({
  title,
  onEdit,
  editLabel,
  children,
}: {
  title: string
  onEdit?: () => void
  editLabel?: string
  children: ReactNode
}) {
  return (
    <div>
      <div className="flex items-center justify-between border-b border-ink pb-2">
        <h3 className="text-sm font-medium text-ink">{title}</h3>
        {onEdit && (
          <button type="button" onClick={onEdit} className="flex items-center gap-1.5 text-xs text-steel hover:underline">
            <Pencil className="size-3" aria-hidden />
            {editLabel}
          </button>
        )}
      </div>
      <dl className="divide-y divide-line">{children}</dl>
    </div>
  )
}

function ReviewRow({ label, value, ltr }: { label: string; value?: string; ltr?: boolean }) {
  return (
    <div className="grid grid-cols-5 gap-4 py-2.5 text-sm">
      <dt className="col-span-2 text-stone">{label}</dt>
      <dd className="col-span-3 break-words text-ink" dir={ltr ? 'ltr' : undefined}>
        <span className={cn('block', ltr && 'rtl:text-end')}>{value || '—'}</span>
      </dd>
    </div>
  )
}
