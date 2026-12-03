import { SectionHeader, SectionReveal } from './SectionReveal';

const LEVEL_STYLES = {
  'Primary Focus':
    'border-emerald-500/35 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300',
  Core: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  'Working Knowledge':
    'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  'Project Stack':
    'border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300',
  Applied:
    'border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300',
  'Daily Workflow':
    'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  'API Testing':
    'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Foundation:
    'border-violet-500/30 bg-violet-500/10 text-violet-800 dark:text-violet-300',
};

export function Skills({ skillsData }) {
  return (
    <SectionReveal
      id="skills"
      ariaLabelledBy="skills-heading"
      className="border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="skills-heading"
          eyebrow="03 / Capabilities"
          title={skillsData.heading}
          subtitle={skillsData.subtitle}
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skillsData.categories.map((category) => (
            <div
              key={category.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-500/35 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <h3 className="font-mono text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                {category.name}
              </h3>

              <ul className="mt-4 space-y-2.5">
                {category.items.map((skill) => {
                  const badgeClass =
                    LEVEL_STYLES[skill.level] ||
                    'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
                  return (
                    <li
                      key={skill.name}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {skill.name}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badgeClass}`}
                      >
                        {skill.level}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </SectionReveal>
  );
}
