import { Navigate, Route, Routes } from 'react-router-dom'
import { SiteLayout } from './layouts/SiteLayout'
import { AboutPage } from './pages/AboutPage'
import { ActivitiesPage } from './pages/ActivitiesPage'
import { AwardsPage } from './pages/AwardsPage'
import { HomePage } from './pages/HomePage'
import { LinksPage } from './pages/LinksPage'
import { TeamPage } from './pages/TeamPage'
import { TechPage } from './pages/TechPage'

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
        <Route path="links" element={<LinksPage />} />
        <Route path="join" element={<Navigate to="/links" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
