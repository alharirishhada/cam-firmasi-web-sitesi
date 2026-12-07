import { Gem, Headset, Layers, Ruler, ShieldCheck } from 'lucide-react'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useI18n } from '@/hooks/useI18n'

const ICONS = [Gem, Ruler, Layers, ShieldCheck, Headset]

export function WhyChooseUs() {
  const { t } = useI18n()

  return (
    <section className="border-t border-line bg-white py-20 lg:py-32" aria-labelledby="why-title">
      <div className="container-x">
        <SectionHeader index="06" eyebrow={t.home.why.eyebrow} title={t.home.why.title} />
        <ul className="mt-14 grid border-s border-t border-line sm:grid-cols-2 lg:mt-20 lg:grid-cols-5">
          {t.home.why.items.map((item, index) => {
            const Icon = ICONS[index % ICONS.length]
            return (
              <Reveal
                as="li"
                key={item.title}
                delay={index * 0.06}
                className="group flex flex-col border-e border-b border-line p-8 transition-colors duration-500 hover:bg-paper lg:min-h-80"
              >
                <div className="flex items-start justify-between">
                  <Icon className="size-7 text-steel" strokeWidth={1.25} aria-hidden />
                  <span className="text-xs text-stone tabular-nums">0{index + 1}</span>
                </div>
                <h3 className="mt-12 text-lg font-normal text-ink lg:mt-16">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone">{item.body}</p>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
