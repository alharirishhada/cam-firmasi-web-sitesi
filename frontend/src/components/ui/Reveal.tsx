import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'

interface RevealProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode
  delay?: number
  /** Vertical travel in px. */
  offset?: number
  as?: 'div' | 'section' | 'li' | 'article'
}

/** Subtle fade-up when the element scrolls into view (disabled for reduced motion via MotionConfig). */
export function Reveal({ children, delay = 0, offset = 24, as = 'div', ...rest }: RevealProps) {
  const Component = motion[as] as typeof motion.div
  return (
    <Component
      initial={{ opacity: 0, y: offset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </Component>
  )
}
