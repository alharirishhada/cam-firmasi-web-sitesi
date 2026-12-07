import { CheckCircle2, RotateCcw, Save, Unplug } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { AdminCard, AdminPageHeader } from '@/features/admin/AdminUi'
import { ResourceForm } from '@/features/admin/ResourceForm'
import { validateDraft, type Draft, type DraftErrors, type FieldDef } from '@/features/admin/resourceSchema'
import { useI18n } from '@/hooks/useI18n'
import { useSiteData } from '@/hooks/useSiteData'
import { useToast } from '@/hooks/useToast'
import { LANGUAGES } from '@/locales'
import { apiBaseUrl, isApiEnabled } from '@/services/apiClient'
import { resetDemoData, settingsApi } from '@/services/siteService'
import type { SiteSettings } from '@/types'
import { email as emailRule } from '@/utils/validation'

/** Settings are edited as a flat draft; social links are flattened to `social.<network>` keys. */
type FlatSettings = Omit<SiteSettings, 'social'> & Record<`social.${keyof SiteSettings['social']}`, string>

const flatten = (settings: SiteSettings): FlatSettings => ({
  ...settings,
  'social.instagram': settings.social.instagram,
  'social.linkedin': settings.social.linkedin,
  'social.facebook': settings.social.facebook,
  'social.youtube': settings.social.youtube,
})

const unflatten = (flat: FlatSettings): SiteSettings => {
  const { 'social.instagram': instagram, 'social.linkedin': linkedin, 'social.facebook': facebook, 'social.youtube': youtube, ...rest } = flat
  return { ...rest, social: { instagram, linkedin, facebook, youtube } }
}

export function SettingsAdminPage() {
  const { t, f } = useI18n()
  const { settings, refresh } = useSiteData()
  const { notify } = useToast()
  const [draft, setDraft] = useState<FlatSettings | null>(null)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [saving, setSaving] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const value = draft ?? flatten(settings)
  const s = t.admin.settings

  const sections: { title: string; fields: FieldDef[] }[] = [
    {
      title: s.company,
      fields: [
        { name: 'companyName', label: s.companyName, type: 'text', required: true },
        { name: 'legalName', label: s.legalName, type: 'text', required: true },
      ],
    },
    {
      title: s.contactDetails,
      fields: [
        { name: 'email', label: s.email, type: 'text', required: true },
        { name: 'phone', label: s.phone, type: 'text', required: true },
        { name: 'whatsapp', label: s.whatsapp, type: 'text' },
        { name: 'mapUrl', label: s.mapUrl, type: 'text' },
        { name: 'address', label: s.address, type: 'localized', required: true, wide: true },
        { name: 'hours', label: s.hours, type: 'localized', required: true, wide: true },
      ],
    },
    {
      title: s.social,
      fields: [
        { name: 'social.instagram', label: 'Instagram', type: 'text' },
        { name: 'social.linkedin', label: 'LinkedIn', type: 'text' },
        { name: 'social.facebook', label: 'Facebook', type: 'text' },
        { name: 'social.youtube', label: 'YouTube', type: 'text' },
      ],
    },
    {
      title: s.system,
      fields: [
        {
          name: 'defaultLanguage',
          label: s.defaultLanguage,
          type: 'select',
          options: LANGUAGES.map((language) => ({ value: language.code, label: language.label })),
        },
        { name: 'quoteNotificationEmail', label: s.quoteEmail, type: 'text' },
      ],
    },
  ]

  const change = (name: string, next: unknown) => {
    setDraft({ ...value, [name]: next } as FlatSettings)
    if (errors[name]) setErrors((current) => ({ ...current, [name]: '' }))
  }

  const save = async () => {
    const allFields = sections.flatMap((section) => section.fields)
    const nextErrors = validateDraft(value as unknown as Draft, allFields, t.validation.required)
    for (const key of ['email', 'quoteNotificationEmail'] as const) {
      if (!nextErrors[key] && emailRule(value[key])) nextErrors[key] = t.validation.email
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      notify(t.admin.common.error, 'error')
      return
    }
    setSaving(true)
    try {
      await settingsApi.update(unflatten(value))
      refresh()
      setDraft(null)
      notify(t.admin.common.saved)
    } catch {
      notify(t.common.errorBody, 'error')
    } finally {
      setSaving(false)
    }
  }

  const reset = () => {
    resetDemoData()
    refresh()
    setDraft(null)
    setResetOpen(false)
    notify(t.admin.common.saved)
  }

  return (
    <div className="max-w-4xl">
      <AdminPageHeader
        title={s.title}
        description={s.intro}
        actions={
          <Button size="sm" onClick={save} loading={saving} disabled={!draft} icon={<Save className="size-4" aria-hidden />}>
            {t.admin.common.save}
          </Button>
        }
      />
      <div className="space-y-6">
        {sections.map((section) => (
          <AdminCard key={section.title} title={section.title}>
            <div className="p-5">
              <ResourceForm fields={section.fields} draft={value as unknown as Draft} errors={errors} onChange={change} />
            </div>
          </AdminCard>
        ))}

        <AdminCard title={s.api}>
          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-3 text-sm text-ink">
              {isApiEnabled ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
              ) : (
                <Unplug className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
              )}
              <span>{isApiEnabled ? f(s.apiConnected, { url: apiBaseUrl }) : s.apiMock}</span>
            </p>
            {!isApiEnabled && (
              <Button variant="outline" size="sm" onClick={() => setResetOpen(true)} icon={<RotateCcw className="size-4" aria-hidden />}>
                {s.resetDemo}
              </Button>
            )}
          </div>
        </AdminCard>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title={s.resetDemo}
        body={s.resetDemoBody}
        confirmLabel={s.resetDemo}
        onConfirm={reset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  )
}
