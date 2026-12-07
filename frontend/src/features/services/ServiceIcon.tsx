import { Building2, Compass, Factory, HardHat, Scissors, type LucideProps } from 'lucide-react'
import type { Service } from '@/types'

const ICONS = {
  factory: Factory,
  scissors: Scissors,
  'hard-hat': HardHat,
  building: Building2,
  compass: Compass,
} satisfies Record<Service['icon'], unknown>


export function ServiceIcon({ name, ...props }: { name: Service['icon'] } & LucideProps) {
  const Icon = ICONS[name] ?? Factory
  return <Icon strokeWidth={1.25} aria-hidden {...props} />
}
