import { GraduationCap } from 'lucide-react';
import { SectionHeader, SectionReveal } from './SectionReveal';

export function About({ profile }) {
  const { about, education } = profile;

  return (
    <SectionReveal
      id="about"
      ariaLabelledBy="about-heading"
      className="border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="about-heading"
          eyebrow="01 / Background"
          title={about.heading}
          subtitle={about.summary}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {about.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="text-sm leading-7 text-slate-700 sm:text-base dark:text-slate-300"
              >
                {paragraph}
              </p>
            ))}

            <div className="mt-6 flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {education.degree}
                </p>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                  {education.institution}
                </p>
                <p className="mt-1 font-mono text-xs text-emerald-700 dark:text-emerald-400">
                  {education.year} · Expected Graduation {education.expectedGraduation}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {about.quickFacts.map((fact) => (
              <div
                key={fact.label}
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-500/40 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  {fact.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {fact.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionReveal>
  );
}
