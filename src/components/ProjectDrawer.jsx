import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  Image as ImageIcon,
  Server,
  X,
} from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useToast } from '../hooks/useToast';
import { LiveStatusBadge } from './LiveStatusBadge';

export function ProjectDrawer({ project, onClose }) {
  const prefersReduced = useReducedMotion();
  const { showToast } = useToast();
  const isOpen = Boolean(project);

  const drawerRef = useFocusTrap({
    isOpen,
    onClose,
  });

  const handleTodoSource = () => {
    showToast({
      title: `${project?.title}: Source link is TODO`,
      description: 'Add sourceUrl in src/data/projects.json to enable this link.',
      type: 'info',
    });
  };

  return (
    <AnimatePresence>
      {project ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="presentation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
          />

          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-project-title"
            tabIndex={-1}
            initial={prefersReduced ? { opacity: 1 } : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 320, damping: 34 }
            }
            className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-slate-200 bg-white p-6 shadow-2xl sm:p-8 dark:border-slate-800 dark:bg-[#0d131a]"
          >
            <div className="flex items-start justify-between gap-4">
              <motion.div
                layoutId={prefersReduced ? undefined : `project-meta-${project.id}`}
                className="flex flex-wrap items-center gap-2"
              >
                {project.featured ? (
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white uppercase dark:bg-emerald-500 dark:text-slate-950">
                    Flagship
                  </span>
                ) : null}
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  {project.role === 'TODO' ? 'Role: TODO' : project.role}
                </span>
                <LiveStatusBadge url={project.liveUrl} status={project.status} />
              </motion.div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-emerald-500/50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5">
              <h2
                id="drawer-project-title"
                className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                {project.title}
              </h2>
              {project.subtitle ? (
                <p className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  {project.subtitle}
                </p>
              ) : null}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
              {project.description || project.outcome}
            </p>

            {/* Screenshots Slot */}
            <div className="mt-6">
              <h3 className="font-mono text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Screenshots
              </h3>
              <div className="mt-2.5 space-y-3">
                {(project.screenshots || []).map((shot, idx) =>
                  shot.src ? (
                    <figure
                      key={idx}
                      className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800"
                    >
                      <img
                        src={shot.src}
                        alt={shot.caption || `${project.title} preview ${idx + 1}`}
                        loading="lazy"
                        width="640"
                        height="360"
                        className="aspect-video w-full object-cover"
                      />
                      {shot.caption ? (
                        <figcaption className="border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                          {shot.caption}
                        </figcaption>
                      ) : null}
                    </figure>
                  ) : (
                    <div
                      key={idx}
                      className="flex aspect-video flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center dark:border-slate-700 dark:bg-slate-900/60"
                    >
                      <ImageIcon
                        className="h-7 w-7 text-slate-400 dark:text-slate-500"
                        aria-hidden="true"
                      />
                      <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                        Screenshot slot
                      </p>
                      <p className="mt-1 max-w-sm text-[11px] text-slate-500 dark:text-slate-400">
                        {shot.caption || 'TODO: Add screenshot image in src/data/projects.json'}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Key Highlights */}
            {project.highlights?.length ? (
              <div className="mt-6">
                <h3 className="font-mono text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Architecture &amp; Highlights
                </h3>
                <ul className="mt-2.5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                      />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Tech Stack */}
            <div className="mt-6">
              <h3 className="font-mono text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Tech Stack
              </h3>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Links */}
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6 dark:border-slate-800">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  Live demo
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  Live demo pending
                </span>
              )}

              {project.sourceUrl && project.sourceUrl !== 'TODO' ? (
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-500/50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-emerald-300"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  Source
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleTodoSource}
                  className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-amber-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  Source (TODO)
                </button>
              )}

              {project.apiUrl ? (
                <a
                  href={project.apiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 underline-offset-4 transition-colors hover:text-emerald-700 hover:underline dark:text-slate-300 dark:hover:text-emerald-300"
                >
                  <Server className="h-3.5 w-3.5" aria-hidden="true" />
                  API endpoint
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
