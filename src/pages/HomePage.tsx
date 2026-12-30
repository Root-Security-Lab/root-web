import { HomeAwardsStrip } from '../components/home/HomeAwardsStrip'
import { HomeCta } from '../components/home/HomeCta'
import { HomeSpotlight } from '../components/home/HomeSpotlight'
import { HomeTimeline } from '../components/home/HomeTimeline'
import { HomeTechLinks } from '../components/home/HomeTechLinks'
import { HomeResearch } from '../components/home/HomeResearch'
import { Seo } from '../components/seo/Seo'
import { Hero } from '../components/sections/Hero'
import { pageMeta } from '../config/siteMeta'

export function HomePage() {
  return (
    <>
      <Seo description={pageMeta.home.description} path={pageMeta.home.path} />
      <Hero />
      <HomeTechLinks />
      <HomeSpotlight />
      <HomeResearch />
      <HomeTimeline />
      <HomeAwardsStrip />
      <HomeCta />
    </>
  )
}
