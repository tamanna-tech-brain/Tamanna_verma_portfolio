import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronRight,
  Code2,
  ExternalLink,
  Server,
  Star,
} from 'lucide-react';
import { LiveStatusBadge } from './LiveStatusBadge';
import { SectionHeader, SectionReveal } from './SectionReveal';
import { useToast } from '../hooks/useToast';

function RoleBadge({ role }) {
  const isTodo = !role || role === 'TODO';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        isTodo
          ? 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
          : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
      }`}
    >
      {isTodo ? 'Role: TODO' : role}
    </span>
  );
}

function ProjectActions({ project, onOpenProject, onTodoAction }) {
  const hasLive = Boolean(project.liveUrl);
  const hasSource = Boolean(project.sourceUrl && project.sourceUrl !== 'TODO');
  const hasApi = Boolean(project.apiUrl);

  const stopProp = (e) => e.stopPropagation();

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800/80">
      <div className="flex flex-wrap items-center gap-2">
        {hasLive ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={stopProp}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
          >
            Live demo
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400">
            Live demo pending
          </span>
        )}

        {hasSource ? (
          <a
            href={project.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={stopProp}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-500/50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-500/50 dark:hover:text-emerald-300"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Source
          </a>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTodoAction(
                `${project.title}: Source URL is TODO`,
                'Add sourceUrl for this project in src/data/projects.json.'
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-amber-500/50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Source (TODO)
          </button>
        )}

        {hasApi ? (
          <a
            href={project.apiUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={stopProp}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 underline-offset-2 transition-colors hover:text-emerald-700 hover:underline dark:text-slate-300 dark:hover:text-emerald-300"
          >
            <Server className="h-3 w-3" aria-hidden="true" />
            API
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
        ) : null}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenProject(project);
        }}
        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
      >
        Inspect
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function Projects({ projects, onSelectProject }) {
  const prefersReduced = useReducedMotion();
  const { showToast } = useToast();

  const handleTodoAction = (title, description) => {
    showToast({ title, description, type: 'info' });
  };

  const handleCardClick = (event, project) => {
    if (event.target.closest('a, button')) return;
    onSelectProject(project);
  };

  const featured = projects.find((p) => p.featured) || projects[0];
  const rest = projects.filter((p) => p.id !== featured?.id);

  return (
    <SectionReveal
      id="projects"
      ariaLabelledBy="projects-heading"
      className="border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="projects-heading"
          eyebrow="02 / Engineering Work"
          title="Selected Projects"
          subtitle="Backend-focused applications and full-stack platforms. Click any project to inspect architecture details, highlights, and links."
        />

        {featured ? (
          <motion.article
            whileHover={prefersReduced ? undefined : { y: -4 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => handleCardClick(e, featured)}
            className="group relative mb-6 cursor-pointer rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-white via-white to-emerald-50/60 p-6 shadow-sm transition-shadow hover:shadow-lg sm:p-7 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <motion.div
                layoutId={prefersReduced ? undefined : `project-meta-${featured.id}`}
                className="flex flex-wrap items-center gap-2"
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase dark:bg-emerald-500 dark:text-slate-950">
                  <Star className="h-3 w-3" aria-hidden="true" />
                  Featured Flagship
                </span>
                <RoleBadge role={featured.role} />
              </motion.div>

              <LiveStatusBadge url={featured.liveUrl} status={featured.status} />
            </div>

            <div className="mt-4 grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                  <button
                    type="button"
                    onClick={() => onSelectProject(featured)}
                    className="text-left transition-colors hover:text-emerald-700 dark:hover:text-emerald-300"
                  >
                    {featured.title}
                  </button>
                </h3>
                <p className="mt-0.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  {featured.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                  {featured.outcome}
                </p>

                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies used">
                  {featured.tech.map((item) => (
                    <li
                      key={item}
                      className="rounded-md border border-slate-200 bg-white/90 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-300"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200/90 bg-white/80 p-4 lg:col-span-5 dark:border-slate-800 dark:bg-slate-950/60">
                <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Key Capabilities
                </p>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                  {featured.highlights.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <ProjectActions
              project={featured}
              onOpenProject={onSelectProject}
              onTodoAction={handleTodoAction}
            />
          </motion.article>
        ) : null}

        <div className="grid gap-5 md:grid-cols-2">
          {rest.map((project) => (
            <motion.article
              key={project.id}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => handleCardClick(e, project)}
              className="flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:border-emerald-500/40 hover:shadow-md sm:p-6 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <motion.div
                    layoutId={prefersReduced ? undefined : `project-meta-${project.id}`}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <RoleBadge role={project.role} />
                  </motion.div>
                  <LiveStatusBadge url={project.liveUrl} status={project.status} />
                </div>

                <h3 className="mt-3.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="text-left transition-colors hover:text-emerald-700 dark:hover:text-emerald-300"
                  >
                    {project.title}
                  </button>
                </h3>

                {project.subtitle ? (
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {project.subtitle}
                  </p>
                ) : null}

                <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {project.outcome}
                </p>

                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies used">
                  {project.tech.map((item) => (
                    <li
                      key={item}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-300"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <ProjectActions
                project={project}
                onOpenProject={onSelectProject}
                onTodoAction={handleTodoAction}
              />
            </motion.article>
          ))}
        </div>
      </div>
    </SectionReveal>
  );
}
