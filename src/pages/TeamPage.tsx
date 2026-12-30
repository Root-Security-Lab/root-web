import { copy, formatCopy } from '../content/copy'
import { useRef, useState } from 'react'
import { asset } from '../lib/asset'
import { useCountUp } from '../hooks/useCountUp'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { Link } from 'react-router-dom'
import { Seo } from '../components/seo/Seo'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { PageShell } from './PageShell'

const team = site.team
const terms = [
  {
    term: team.currentTermLabel,
    badge: copy.teamPage.current,
    members: team.members,
    summary: team.rosterNote,
  },
  ...team.history,
]

export function TeamPage() {
  const [selected, setSelected] = useState(0)
  const term = terms[selected]
  const listRef = useRef<HTMLUListElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  useCountUp(countRef, {
    to: term.members.length,
    format: (count) =>
      formatCopy(copy.teamFormats.memberCount, { count: Math.round(count) }),
  })
  useScrollReveal(listRef, { self: true, y: 0, duration: 0.25 })
  return (
    <>
      <Seo {...pageMeta.team} />
      <PageShell
        kicker={copy.teamPage.kicker}
        title={team.title}
        lead={team.lead}
      >
        <div className="space-y-12 md:space-y-16">
          <section aria-labelledby="advisor">
            <h2 id="advisor" className="directory-heading">
              {team.advisor.label}
              <small>{copy.teamPage.advisorKicker}</small>
            </h2>
            <div className="mt-5 flex items-start gap-5 border-y border-mist/50 py-6 md:items-center md:gap-9">
              <img
                src={asset(team.advisor.portrait)}
                width={808}
                height={1014}
                alt={formatCopy(copy.teamFormats.advisor, {
                  name: team.advisor.name,
                })}
                className="w-22 shrink-0 self-start rounded-sm md:w-32"
              />
              <div className="min-w-0">
                <h3 className="text-2xl font-bold">{team.advisor.name}</h3>
                <p className="mt-2 text-sm text-steel">{team.advisor.role}</p>
                <p className="mt-3 text-sm leading-7 text-ink md:text-base">
                  {team.advisor.research}
                </p>
                <a
                  href={team.advisor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-sm font-semibold text-fluoro-deep hover:underline"
                >
                  {copy.teamPage.faculty}
                </a>
              </div>
            </div>
          </section>
          <section aria-labelledby="roster">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <h2 id="roster" className="directory-heading">
                {team.rosterTitle}
                <small>{copy.teamPage.membersKicker}</small>
              </h2>
              <div
                role="group"
                aria-label={copy.teamPage.chooseTerm}
                className="flex w-full rounded-lg bg-paper-deep p-1 sm:w-auto"
              >
                {terms.map((item, i) => (
                  <button
                    type="button"
                    key={item.term}
                    aria-pressed={selected === i}
                    aria-controls="roster-list"
                    className="min-h-11 flex-1 cursor-pointer rounded-md px-3 text-sm font-bold whitespace-nowrap text-steel hover:text-ink aria-pressed:bg-night aria-pressed:text-fluoro sm:px-6"
                    onClick={() => setSelected(i)}
                  >
                    {item.term}
                  </button>
                ))}
              </div>
            </div>
            <div
              id="roster-list"
              aria-live="polite"
              aria-atomic="true"
              className="mt-5 overflow-hidden rounded-xl border border-mist/55"
            >
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-paper-deep/60 px-5 py-4 text-sm sm:px-7">
                <h3 className="font-bold text-ink">
                  {term.term} · {term.badge} ·{' '}
                  <span ref={countRef}>
                    {formatCopy(copy.teamFormats.memberCount, {
                      count: term.members.length,
                    })}
                  </span>
                </h3>
                <p className="text-steel">{term.summary}</p>
              </div>
              <ul
                ref={listRef}
                className="grid divide-y divide-mist/40 sm:grid-cols-2 sm:divide-y-0 lg:flex"
              >
                {term.members.map((member, i) => (
                  <li
                    className="relative flex flex-1 items-center hover:bg-paper-deep/60 gap-4 px-5 py-5 sm:border-mist/40 sm:odd:border-r lg:flex-col lg:items-start lg:gap-0 lg:border-r lg:px-6 lg:py-7 lg:last:border-0"
                    key={member.name}
                  >
                    <span
                      aria-hidden
                      className="font-mono text-xs text-fluoro-deep"
                    >
                      0{i + 1}
                    </span>
                    <h4 className="text-xl font-bold tracking-wider lg:mt-4 lg:text-2xl">
                      {member.name}
                    </h4>
                    <p className="ml-auto text-sm text-steel lg:ml-0 lg:mt-2">
                      {formatCopy(copy.teamFormats.memberRole, {
                        dept: member.dept,
                        role: member.role,
                      })}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section aria-labelledby="departments">
            <h2 id="departments" className="directory-heading">
              {team.departmentsTitle}
              <small>{copy.teamPage.departmentsKicker}</small>
            </h2>
            <p className="mt-3 text-steel">{team.departmentsLead}</p>
            <div className="mt-6 divide-y divide-mist/45 border-y border-mist/50">
              {team.departments.map((dept, i) => (
                <details className="group" key={dept.name} open={i === 0}>
                  <summary className="flex min-h-18 cursor-pointer list-none items-center gap-5 py-4 hover:text-fluoro-deep [&::-webkit-details-marker]:hidden">
                    <span className="font-mono text-xs text-fluoro-deep">
                      0{i + 1}
                    </span>
                    <h3 className="text-xl font-bold md:w-36">{dept.name}</h3>
                    <span className="text-sm text-steel">{dept.tag}</span>
                    <span
                      aria-hidden
                      className="ml-auto text-2xl text-fluoro-deep group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <div className="max-w-4xl pb-6 pl-9 text-sm leading-7 text-steel">
                    <p>{dept.summary}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {dept.focus.map((item) => (
                        <li
                          className="rounded bg-fluoro-wash px-3 py-1 text-xs text-fluoro-deep"
                          key={item}
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-sm font-semibold text-fluoro-deep">
              <Link to="/join/">{copy.teamPage.join}</Link>
              <Link to={team.charterCallout.href}>
                {team.charterCallout.cta} →
              </Link>
              <Link to="/about/#support-plan">{copy.teamPage.funding}</Link>
            </div>
          </section>
        </div>
      </PageShell>
    </>
  )
}
