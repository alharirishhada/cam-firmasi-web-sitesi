import { Save } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Switch } from '@/components/ui/Field'
import { PageLoader } from '@/components/ui/States'
import { AdminCard, AdminPageHeader } from '@/features/admin/AdminUi'
import { ResourceForm } from '@/features/admin/ResourceForm'
import type { Draft, FieldDef } from '@/features/admin/resourceSchema'
import { useI18n } from '@/hooks/useI18n'
import { useSiteData } from '@/hooks/useSiteData'
import { useToast } from '@/hooks/useToast'
import { contentApi } from '@/services/siteService'
import type { SiteContent } from '@/types'

export function ContentAdminPage() {
  const { t } = useI18n()
  const { content, refresh } = useSiteData()
  const { notify } = useToast()
  const [draft, setDraft] = useState<SiteContent | null>(null)
  const [saving, setSaving] = useState(false)
  const value = draft ?? content
  const c = t.admin.content

  const change = (name: string, next: unknown) => setDraft({ ...value, [name]: next } as SiteContent)

  const save = async () => {
    setSaving(true)
    try {
      await contentApi.update(value)
      refresh()
      setDraft(null)
      notify(t.admin.common.saved)
    } catch {
      notify(t.common.errorBody, 'error')
    } finally {
      setSaving(false)
    }
  }

  if (!value) return <PageLoader />

  const sections: { title: string; fields: FieldDef[] }[] = [
    {
      title: c.hero,
      fields: [
        { name: 'heroTitle', label: c.heroTitle, type: 'localized', wide: true, hint: t.hero.title },
        { name: 'heroIntro', label: c.heroIntro, type: 'localized-text' },
      ],
    },
    { title: c.about, fields: [{ name: 'aboutIntro', label: c.aboutIntro, type: 'localized-text' }] },
    { title: c.announcement, fields: [{ name: 'announcement', label: c.announcementText, type: 'localized', wide: true }] },
  ]

  return (
    <div className="max-w-4xl">
      <AdminPageHeader
        title={c.title}
        description={c.intro}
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
              <ResourceForm fields={section.fields} draft={value as unknown as Draft} errors={{}} onChange={change} />
              {section.title === c.announcement && (
                <div className="mt-5">
                  <Switch
                    checked={value.showAnnouncement}
                    onChange={(checked) => change('showAnnouncement', checked)}
                    label={c.showAnnouncement}
                  />
                </div>
              )}
            </div>
          </AdminCard>
        ))}
      </div>
    </div>
  )
}
