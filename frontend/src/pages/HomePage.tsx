import { QuoteCta } from '@/components/sections/QuoteCta'
import { AboutSplit } from '@/features/home/AboutSplit'
import { CategoryGrid } from '@/features/home/CategoryGrid'
import { FeaturedProducts } from '@/features/home/FeaturedProducts'
import { FeaturedProjects } from '@/features/home/FeaturedProjects'
import { HeroSection } from '@/features/home/HeroSection'
import { ServicesSection } from '@/features/home/ServicesSection'
import { WhyChooseUs } from '@/features/home/WhyChooseUs'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

export function HomePage() {
  useDocumentMeta()
  return (
    <>
      <HeroSection />
      <CategoryGrid />
      <AboutSplit />
      <FeaturedProducts />
      <ServicesSection />
      <FeaturedProjects />
      <WhyChooseUs />
      <QuoteCta />
    </>
  )
}
