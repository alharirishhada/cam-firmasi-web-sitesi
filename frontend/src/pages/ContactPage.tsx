import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { useSiteData } from '@/hooks/useSiteData'
import { useToast } from '@/hooks/useToast'
import { messagesApi } from '@/services/inboxService'
import type { ContactMessageInput } from '@/types'
import { email, hasErrors, minLength, phone, required, validate, type Errors, type Schema } from '@/utils/validation'

const EMPTY: ContactMessageInput = { name: '', email: '', phone: '', subject: 'general', message: '' }

const schema: Schema<ContactMessageInput> = {
  name: [required],
  email: [required, email],
  phone: [phone],
  subject: [required],
  message: [required, minLength(10)],
}

type Subject = keyof ReturnType<typeof useI18n>['t']['contact']['form']['subjects']

export function ContactPage() {
  const { t, l } = useI18n()
  const { settings } = useSiteData()
  const { notify } = useToast()
  useDocumentMeta(t.nav.contact, t.contact.intro)

  const [values, setValues] = useState<ContactMessageInput>(EMPTY)
  const [errors, setErrors] = useState<Errors<ContactMessageInput>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')

  const set = <K extends keyof ContactMessageInput>(key: K, value: ContactMessageInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors = validate(values, schema)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) {
      const firstKey = Object.keys(nextErrors)[0]
      document.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus()
      return
    }
    setStatus('sending')
    try {
      await messagesApi.submit(values)
      setStatus('sent')
      setValues(EMPTY)
    } catch {
      setStatus('idle')
      notify(t.common.errorBody, 'error')
    }
  }

  const error = (key: keyof ContactMessageInput) => (errors[key] ? t.validation[errors[key]] : undefined)
  const phoneHref = `tel:${settings.phone.replace(/\s/g, '')}`
  const whatsappHref = `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`

  const info = [
    { icon: MapPin, label: t.contact.info.showroom, value: l(settings.address), href: settings.mapUrl, external: true },
    { icon: Phone, label: t.contact.info.phone, value: settings.phone, href: phoneHref, ltr: true },
    { icon: MessageCircle, label: t.contact.info.whatsapp, value: settings.whatsapp, href: whatsappHref, external: true, ltr: true },
    { icon: Mail, label: t.contact.info.email, value: settings.email, href: `mailto:${settings.email}` },
    { icon: Clock, label: t.contact.info.hours, value: l(settings.hours) },
  ]

  return (
    <>
      <PageHeader eyebrow={t.contact.eyebrow} title={t.contact.title} intro={t.contact.intro} crumbs={[{ label: t.nav.contact }]} />

      <section className="container-x grid gap-14 py-16 lg:grid-cols-12 lg:py-24">
        <Reveal className="lg:col-span-5">
          <ul className="border-t border-ink">
            {info.map((item) => (
              <li key={item.label} className="flex gap-5 border-b border-line py-6">
                <item.icon className="mt-0.5 size-5 shrink-0 text-steel" strokeWidth={1.5} aria-hidden />
                <div>
                  <p className="eyebrow">{item.label}</p>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      className="mt-2 block text-base text-ink hover:text-steel"
                      dir={item.ltr ? 'ltr' : undefined}
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-2 text-base text-ink">{item.value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 aspect-[4/3] overflow-hidden border border-line bg-mist">
            <iframe
              title={t.contact.info.showroom}
              src="https://www.openstreetmap.org/export/embed.html?bbox=29.33%2C40.81%2C29.39%2C40.85&layer=mapnik&marker=40.83%2C29.36"
              className="size-full grayscale"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
          <a
            href={settings.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm text-stone underline-offset-4 hover:text-ink hover:underline"
          >
            {t.contact.info.directions}
          </a>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
          <div className="border border-line bg-white p-6 sm:p-10">
            {status === 'sent' ? (
              <div className="flex flex-col items-start py-10" role="status">
                <CheckCircle2 className="size-10 text-steel" strokeWidth={1.25} aria-hidden />
                <h2 className="mt-6 text-3xl font-light">{t.contact.form.successTitle}</h2>
                <p className="mt-3 text-stone">{t.contact.form.successBody}</p>
                <Button variant="outline" className="mt-8" onClick={() => setStatus('idle')}>
                  {t.contact.form.another}
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <h2 className="text-2xl font-light">{t.contact.form.title}</h2>
                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <Field label={t.contact.form.name} error={error('name')}>
                    {(props) => (
                      <Input {...props} name="name" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} />
                    )}
                  </Field>
                  <Field label={t.contact.form.email} error={error('email')}>
                    {(props) => (
                      <Input
                        {...props}
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => set('email', e.target.value)}
                      />
                    )}
                  </Field>
                  <Field label={t.contact.form.phone} error={error('phone')} optionalLabel={t.common.optional}>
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
                  <Field label={t.contact.form.subject} error={error('subject')}>
                    {(props) => (
                      <Select {...props} name="subject" value={values.subject} onChange={(e) => set('subject', e.target.value)}>
                        {(Object.keys(t.contact.form.subjects) as Subject[]).map((key) => (
                          <option key={key} value={key}>
                            {t.contact.form.subjects[key]}
                          </option>
                        ))}
                      </Select>
                    )}
                  </Field>
                  <Field label={t.contact.form.message} error={error('message')} className="sm:col-span-2">
                    {(props) => (
                      <Textarea
                        {...props}
                        name="message"
                        rows={6}
                        value={values.message}
                        onChange={(e) => set('message', e.target.value)}
                      />
                    )}
                  </Field>
                </div>
                <Button type="submit" size="lg" className="mt-8 w-full sm:w-auto" loading={status === 'sending'} arrow>
                  {status === 'sending' ? t.contact.form.sending : t.contact.form.submit}
                </Button>
              </form>
            )}
          </div>
        </Reveal>
      </section>
    </>
  )
}
