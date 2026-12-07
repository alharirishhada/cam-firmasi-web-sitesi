import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Img } from '@/components/ui/Img'
import { useI18n } from '@/hooks/useI18n'
import { paths } from '@/routes/paths'
import type { Project } from '@/types'
import { cn } from '@/utils/cn'

interface ProjectCardProps {
  project: Project
  /** Tailwind aspect ratio class for the image. */
  aspect?: string
  size?: 'md' | 'lg'
  sizes?: string
  className?: string
}

export function ProjectCard({ project, aspect = 'aspect-[4/3]', size = 'md', sizes, className }: ProjectCardProps) {
  const { t, l } = useI18n()
  return (
    <article className={cn('group', className)}>
      <Link to={paths.project(project.slug)} className="block">
        <div className={cn('relative overflow-hidden bg-mist', aspect)}>
          <Img
            src={project.cover}
            alt={l(project.title)}
            width={size === 'lg' ? 1600 : 1000}
            sizes={sizes ?? (size === 'lg' ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 1024px) 40vw, 100vw')}
            wrapperClassName="absolute inset-0"
            className="transition-transform duration-[1.4s] ease-architect group-hover:scale-[1.04]"
          />
          <span className="absolute end-4 top-4 flex size-11 translate-y-2 items-center justify-center bg-white text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="size-5 rtl:-scale-x-100" aria-hidden />
          </span>
        </div>
        <div className="mt-5 flex items-start justify-between gap-6">
          <div>
            <h3 className={cn('font-light text-ink', size === 'lg' ? 'text-2xl lg:text-3xl' : 'text-xl')}>
              {l(project.title)}
            </h3>
            <p className="mt-1.5 text-sm text-stone">
              {l(project.location)} · {project.year}
            </p>
          </div>
          <span className="eyebrow mt-1.5 shrink-0">{t.projects.categories[project.category]}</span>
        </div>
      </Link>
    </article>
  )
}
