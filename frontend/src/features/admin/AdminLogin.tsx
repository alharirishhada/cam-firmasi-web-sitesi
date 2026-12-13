import { useState, type FormEvent } from 'react'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { LogoMark } from '@/components/layout/Logo'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { ApiError } from '@/services/apiClient'
import { authApi, type AdminUser } from '@/services/authService'

/** Sign-in screen shown in place of the admin panel until the API confirms a session. */
export function AdminLogin({ onSuccess }: { onSuccess: (admin: AdminUser) => void }) {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useDocumentMeta(`${t.admin.auth.title} · ${t.admin.title}`)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      onSuccess(await authApi.login(email.trim(), password))
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0
      setError(status === 401 ? t.admin.auth.invalid : status === 429 ? t.admin.auth.tooMany : t.admin.auth.failed)
      setPassword('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-mist/60">
      <div className="flex justify-end p-4">
        <LanguageSwitcher />
      </div>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <form onSubmit={submit} className="w-full max-w-sm border border-line bg-white p-8" noValidate>
          <LogoMark className="size-8" />
          <h1 className="mt-6 text-xl font-medium text-ink">{t.admin.auth.title}</h1>
          <p className="mt-2 text-sm text-stone">{t.admin.auth.intro}</p>

          <div className="mt-8 flex flex-col gap-5">
            <Field label={t.admin.auth.email}>
              {(props) => (
                <Input
                  {...props}
                  type="email"
                  dir="ltr"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              )}
            </Field>
            <Field label={t.admin.auth.password} error={error || undefined}>
              {(props) => (
                <Input
                  {...props}
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              )}
            </Field>
          </div>

          <Button type="submit" className="mt-8 w-full" loading={loading} disabled={!email || !password}>
            {t.admin.auth.submit}
          </Button>
        </form>
      </main>
    </div>
  )
}
