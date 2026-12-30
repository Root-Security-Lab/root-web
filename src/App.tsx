import { copy } from './content/copy'
import { Link, Route, Routes } from 'react-router-dom'
import { SiteLayout } from './layouts/SiteLayout'
import { AboutPage } from './pages/AboutPage'
import { ActivitiesPage } from './pages/ActivitiesPage'
import { AwardsPage } from './pages/AwardsPage'
import { CharterPage } from './pages/CharterPage'
import { HomePage } from './pages/HomePage'
import { JoinPage } from './pages/JoinPage'
import { LinksPage } from './pages/LinksPage'
import { FriendLinkApplyPage } from './pages/FriendLinkApplyPage'
import { accessKey, applicationPath } from './features/friend-links/route'
import { TeamPage } from './pages/TeamPage'
import { TechPage } from './pages/TechPage'

export function NotFound() {
  return (
    <section className="min-h-[60vh] bg-night px-5 pt-32 text-center text-paper">
      <h1 className="text-3xl font-bold">{copy.app.notFound}</h1>
      <Link to="/" className="mt-5 inline-block text-fluoro">
        {copy.app.backHome}
      </Link>
    </section>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="tech" element={<TechPage />} />
        <Route path="awards" element={<AwardsPage />} />
        <Route path="activities" element={<ActivitiesPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="charter" element={<CharterPage />} />
        <Route path="join" element={<JoinPage />} />
        <Route path="links" element={<LinksPage />} />
        {accessKey && applicationPath && (
          <Route
            path={applicationPath}
            element={<FriendLinkApplyPage accessKey={accessKey} />}
          />
        )}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
