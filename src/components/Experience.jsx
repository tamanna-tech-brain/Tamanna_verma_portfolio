import { Briefcase, Trophy } from 'lucide-react';
import { SectionHeader, SectionReveal } from './SectionReveal';

export function Experience({ experienceData }) {
  return (
    <SectionReveal
      id="experience"
      ariaLabelledBy="experience-heading"
      className="border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="experience-heading"
          eyebrow="06 / Track Record"
          title="Experience & Achievements"
          subtitle="Virtual internship training, high-scoring technical assessments, and hackathon participation."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h3 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              <Briefcase className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Experience
            </h3>

            {experienceData.experience.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    {item.type}
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {item.period}
                  </span>
                </div>

                <h4 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                  {item.role}
                </h4>
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  {item.organization}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.summary}
                </p>

                <ul className="mt-4 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                  {item.highlights.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-300"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-6">
            <h3 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              <Trophy className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Achievements &amp; Hackathons
            </h3>

            <div className="space-y-3.5">
              {experienceData.achievements.map((ach) => (
                <article
                  key={ach.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-emerald-500/35 sm:p-5 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {ach.title}
                    </h4>
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                      {ach.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {ach.issuer}
                    {ach.date && ach.date !== 'TODO' ? ` · ${ach.date}` : ''}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {ach.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SectionReveal>
  );
}
