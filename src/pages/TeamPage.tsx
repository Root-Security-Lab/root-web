import { Seo } from '../components/seo/Seo'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { PageShell } from './PageShell'

export function TeamPage() {
  return (
    <>
    <Seo title={pageMeta.team.title} description={pageMeta.team.description} path={pageMeta.team.path} />
    <PageShell kicker="TEAM" title={site.team.title} lead={site.team.lead}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {site.team.members.map((member) => (
          <li key={`${member.role}-${member.name}`} className="rounded-xl border border-mist p-5">
            <p className="text-xs tracking-wider text-steel">{member.dept}</p>
            <p className="font-display mt-2 text-xl font-semibold">{member.name}</p>
            <p className="mt-1 text-sm text-forest">{member.role}</p>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-sm text-steel">{site.team.note}</p>
    </PageShell>
    </>
  )
}
