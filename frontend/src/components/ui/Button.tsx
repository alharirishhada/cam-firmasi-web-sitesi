import { ArrowRight, Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '@/utils/cn'

type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'light' | 'outline-light' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-white hover:bg-steel border border-ink hover:border-steel',
  accent: 'bg-steel text-white hover:bg-steel-dark border border-steel hover:border-steel-dark',
  outline: 'border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-white',
  ghost: 'text-ink hover:bg-mist border border-transparent',
  light: 'bg-white text-ink hover:bg-paper border border-white',
  'outline-light': 'border border-white/40 text-white hover:bg-white hover:text-ink hover:border-white',
  danger: 'bg-danger text-white hover:bg-danger/90 border border-danger',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-xs gap-2',
  md: 'h-11 px-6 text-sm gap-2.5',
  lg: 'h-14 px-8 text-sm gap-3',
}

interface CommonProps {
  variant?: Variant
  size?: Size
  /** Shows a trailing arrow that nudges on hover (mirrored in RTL). */
  arrow?: boolean
  icon?: ReactNode
  loading?: boolean
  className?: string
  children: ReactNode
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined; href?: undefined }
type RouterLinkProps = CommonProps & Omit<LinkProps, 'className' | 'children'> & { to: LinkProps['to']; href?: undefined }
type AnchorProps = CommonProps & { href: string; to?: undefined; target?: string; rel?: string; download?: boolean }

export type ButtonLikeProps = ButtonProps | RouterLinkProps | AnchorProps

function classes({ variant = 'primary', size = 'md', className }: CommonProps) {
  return cn(
    'group/button inline-flex shrink-0 items-center justify-center font-medium tracking-wide whitespace-nowrap transition-colors duration-300 ease-architect disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  )
}

function Content({ arrow, icon, loading, children }: CommonProps) {
  return (
    <>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      <span>{children}</span>
      {arrow && (
        <ArrowRight
          className="size-4 transition-transform duration-300 ease-architect group-hover/button:translate-x-1 rtl:-scale-x-100 rtl:group-hover/button:-translate-x-1"
          aria-hidden
        />
      )}
    </>
  )
}

export function Button(props: ButtonLikeProps) {
  const { variant, size, arrow, icon, loading, className, children, ...rest } = props
  const common = { variant, size, arrow, icon, loading, className, children }

  if ('to' in rest && rest.to !== undefined) {
    return (
      <Link {...(rest as LinkProps)} className={classes(common)}>
        <Content {...common} />
      </Link>
    )
  }

  if ('href' in rest && rest.href !== undefined) {
    const anchor = rest as AnchorProps
    return (
      <a href={anchor.href} target={anchor.target} rel={anchor.rel} download={anchor.download} className={classes(common)}>
        <Content {...common} />
      </a>
    )
  }

  const button = rest as ButtonHTMLAttributes<HTMLButtonElement>
  return (
    <button type="button" {...button} disabled={button.disabled || loading} className={classes(common)}>
      <Content {...common} />
    </button>
  )
}

/** Understated text link with an animated underline. */
export function TextLink({
  to,
  children,
  className,
  arrow = true,
}: {
  to: string
  children: ReactNode
  className?: string
  arrow?: boolean
}) {
  return (
    <Link to={to} className={cn('group/link inline-flex items-center gap-2 text-sm font-medium text-ink', className)}>
      <span className="link-underline pb-0.5">{children}</span>
      {arrow && (
        <ArrowRight
          className="size-4 transition-transform duration-300 group-hover/link:translate-x-1 rtl:-scale-x-100 rtl:group-hover/link:-translate-x-1"
          aria-hidden
        />
      )}
    </Link>
  )
}
