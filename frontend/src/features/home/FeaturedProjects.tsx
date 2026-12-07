import { TextLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Skeleton } from '@/components/ui/States'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { projectsApi } from '@/services/contentService'
import { paths } from '@/routes/paths'

/** Editorial gallery: one lead project, then an offset two-column rhythm. */
export function FeaturedProjects() {
  const { t } = useI18n()
  const { data: projects } = useAsync(() => projectsApi.featured(5), [])
  const [lead, ...rest] = projects ?? []

  return (
    <section className="bg-paper py-20 lg:py-32" aria-labelledby="projects-title">
      <div className="container-x">
        <SectionHeader
          index="05"
          eyebrow={t.home.projects.eyebrow}
          title={t.home.projects.title}
          intro={t.home.projects.intro}
          action={<TextLink to={paths.projects}>{t.common.viewAll}</TextLink>}
        />

        {!projects && <Skeleton className="mt-20 aspect-[16/9] w-full" />}

        {lead && (
          <div className="mt-14 grid gap-x-6 gap-y-14 lg:mt-20 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <ProjectCard project={lead} aspect="aspect-[16/10]" size="lg" />
            </Reveal>
            {rest[0] && (
              <Reveal delay={0.1} className="lg:col-span-4 lg:mt-40">
                <ProjectCard project={rest[0]} aspect="aspect-[4/5]" />
              </Reveal>
            )}
            {rest[1] && (
              <Reveal className="lg:col-span-4 lg:mt-24">
                <ProjectCard project={rest[1]} aspect="aspect-[4/5]" />
              </Reveal>
            )}
            {rest[2] && (
              <Reveal delay={0.1} className="lg:col-span-8">
                <ProjectCard project={rest[2]} aspect="aspect-[16/10]" size="lg" />
              </Reveal>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
