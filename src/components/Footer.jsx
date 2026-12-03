import { ArrowUp } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

export function Footer({ profile }) {
  const prefersReduced = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="border-t border-slate-200/80 bg-white/60 py-8 dark:border-slate-800/80 dark:bg-[#070a0e]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {profile.name}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            {profile.education.degree} · {profile.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
          <a
            href={profile.socials.github.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-emerald-700 dark:hover:text-emerald-300"
          >
            <GitHubIcon className="h-4 w-4" />
            GitHub
          </a>
          <a
            href={profile.socials.linkedin.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-emerald-700 dark:hover:text-emerald-300"
          >
            <LinkedInIcon className="h-4 w-4" />
            LinkedIn
          </a>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            Top
          </button>
        </div>
      </div>
    </footer>
  );
}
