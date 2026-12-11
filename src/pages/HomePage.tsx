import { HomeAwardsStrip } from '../components/home/HomeAwardsStrip'
import { HomeCta } from '../components/home/HomeCta'
import { HomePortals } from '../components/home/HomePortals'
import { HomeSpotlight } from '../components/home/HomeSpotlight'
import { Seo } from '../components/seo/Seo'
import { Hero } from '../components/sections/Hero'
import { TechMarquee } from '../components/sections/TechMarquee'
import { pageMeta } from '../config/siteMeta'

export function HomePage() {
  return (
    <>
      <Seo description={pageMeta.home.description} path={pageMeta.home.path} />
      {/* 黑 */}
      <Hero />
      <TechMarquee />
      {/* 黑 / 白 / 黑 — Spotlight 内部交替 */}
      <HomeSpotlight />
      {/* 白 */}
      <HomePortals />
      {/* 黑 */}
      <HomeAwardsStrip />
      {/* 白 */}
      <HomeCta />
    </>
  )
}
